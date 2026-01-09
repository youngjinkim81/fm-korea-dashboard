'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Treemap,
} from 'recharts';

interface Comment {
  id: string;
  username: string;
  date: string;
  comment: string;
  is_reply: boolean;
  depth: number;
  parent_id: string | null;
  companies: string;
  main_category: string;
  sub_category: string;
  sentiment: number;
}

interface Statistics {
  total_comments: number;
  company_mentions: { [key: string]: number };
  category_distribution: { [key: string]: number };
  sub_category_distribution: { [key: string]: number };
  sentiment_distribution: { [key: string]: number };
  company_sentiment: { [key: string]: { [key: string]: number } };
  top_influential_comments: Array<{
    id: string;
    username: string;
    date: string;
    comment: string;
    reply_count: number;
    sentiment: number;
    companies: string;
    main_category: string;
  }>;
}

interface WordCloudData {
  text: string;
  value: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];
const SENTIMENT_COLORS = {
  '1': '#EF4444', // 매우 부정 - red
  '2': '#F97316', // 부정 - orange
  '3': '#6B7280', // 보통 - gray
  '4': '#10B981', // 긍정 - green
  '5': '#3B82F6', // 매우 긍정 - blue
};

const SENTIMENT_LABELS: { [key: string]: string } = {
  '1': '매우 부정',
  '2': '부정',
  '3': '보통',
  '4': '긍정',
  '5': '매우 긍정',
};

export default function Dashboard() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [wordcloud, setWordcloud] = useState<WordCloudData[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedSentiment, setSelectedSentiment] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/analyzed_comments.json').then((res) => res.json()),
      fetch('/statistics.json').then((res) => res.json()),
      fetch('/wordcloud_data.json').then((res) => res.json()),
    ])
      .then(([commentsData, statsData, wordcloudData]) => {
        setComments(commentsData);
        setStatistics(statsData);
        setWordcloud(wordcloudData);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error loading data:', error);
        setLoading(false);
      });
  }, []);

  // 필터링된 댓글
  const filteredComments = useMemo(() => {
    return comments.filter((comment) => {
      if (selectedCompany && !comment.companies.includes(selectedCompany)) return false;
      if (selectedCategory && !comment.main_category.includes(selectedCategory)) return false;
      if (selectedSentiment && comment.sentiment.toString() !== selectedSentiment) return false;
      return true;
    });
  }, [comments, selectedCompany, selectedCategory, selectedSentiment]);

  // 동적 통계 계산
  const dynamicStats = useMemo(() => {
    const stats = {
      companyMentions: {} as { [key: string]: number },
      categoryDistribution: {} as { [key: string]: number },
      sentimentDistribution: {} as { [key: string]: number },
    };

    filteredComments.forEach((comment) => {
      // 기관 언급
      if (comment.companies) {
        comment.companies.split(';').forEach((company) => {
          stats.companyMentions[company] = (stats.companyMentions[company] || 0) + 1;
        });
      }

      // 카테고리
      comment.main_category.split(';').forEach((cat) => {
        stats.categoryDistribution[cat] = (stats.categoryDistribution[cat] || 0) + 1;
      });

      // 감성
      const sentimentKey = comment.sentiment.toString();
      stats.sentimentDistribution[sentimentKey] = (stats.sentimentDistribution[sentimentKey] || 0) + 1;
    });

    return stats;
  }, [filteredComments]);

  // 차트 데이터
  const companyData = useMemo(() => {
    return Object.entries(dynamicStats.companyMentions)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [dynamicStats.companyMentions]);

  const sentimentData = useMemo(() => {
    return Object.entries(dynamicStats.sentimentDistribution).map(
      ([sentiment, count]) => ({
        name: SENTIMENT_LABELS[sentiment],
        value: count,
        sentiment,
      })
    );
  }, [dynamicStats.sentimentDistribution]);

  const categoryData = useMemo(() => {
    return Object.entries(dynamicStats.categoryDistribution)
      .map(([name, size]) => ({ name, size }))
      .sort((a, b) => b.size - a.size);
  }, [dynamicStats.categoryDistribution]);

  const topWords = wordcloud.slice(0, 30);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl">로딩 중...</div>
      </div>
    );
  }

  if (!statistics) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-2xl">데이터를 불러올 수 없습니다.</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <header className="bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold">FM Korea 댓글 분석 대시보드</h1>
          <p className="mt-2 text-gray-400">
            한국 독립 AI 파운데이션 모델 프로젝트에 대한 여론 분석 (총 {statistics.total_comments}개 댓글)
          </p>
        </div>
      </header>

      {/* Filters */}
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-800 rounded-lg p-4 flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">기관</label>
            <select
              value={selectedCompany}
              onChange={(e) => setSelectedCompany(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded px-3 py-2"
            >
              <option value="">전체</option>
              {Object.keys(statistics.company_mentions).map((company) => (
                <option key={company} value={company}>
                  {company}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">카테고리</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded px-3 py-2"
            >
              <option value="">전체</option>
              {Object.keys(statistics.category_distribution).map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">감성</label>
            <select
              value={selectedSentiment}
              onChange={(e) => setSelectedSentiment(e.target.value)}
              className="bg-gray-700 border border-gray-600 rounded px-3 py-2"
            >
              <option value="">전체</option>
              {Object.entries(SENTIMENT_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {(selectedCompany || selectedCategory || selectedSentiment) && (
            <div className="flex items-end">
              <button
                onClick={() => {
                  setSelectedCompany('');
                  setSelectedCategory('');
                  setSelectedSentiment('');
                }}
                className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded"
              >
                필터 초기화
              </button>
            </div>
          )}

          <div className="flex items-end ml-auto">
            <div className="text-sm text-gray-400">
              {filteredComments.length !== comments.length && (
                <span>필터링된 댓글: {filteredComments.length}개</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 기관별 언급 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">
              기관별 언급 횟수
              {(selectedCompany || selectedCategory || selectedSentiment) && (
                <span className="text-sm text-gray-400 ml-2">(필터링됨)</span>
              )}
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={companyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                  labelStyle={{ color: '#F3F4F6' }}
                />
                <Bar
                  dataKey="value"
                  fill="#3B82F6"
                  onClick={(data) => {
                    if (data && data.name) {
                      setSelectedCompany(data.name);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-gray-400 mt-2 text-center">
              💡 막대를 클릭하면 해당 기관으로 필터링됩니다
            </p>
          </div>

          {/* 감성 분포 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">
              감성 분포
              {(selectedCompany || selectedCategory || selectedSentiment) && (
                <span className="text-sm text-gray-400 ml-2">(필터링됨)</span>
              )}
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sentimentData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => `${entry.name}: ${entry.value}`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                  onClick={(data) => {
                    if (data && data.sentiment) {
                      setSelectedSentiment(data.sentiment);
                    }
                  }}
                  style={{ cursor: 'pointer' }}
                >
                  {sentimentData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={SENTIMENT_COLORS[entry.sentiment as keyof typeof SENTIMENT_COLORS]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#1F2937', border: 'none' }}
                  labelStyle={{ color: '#F3F4F6' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <p className="text-xs text-gray-400 mt-2 text-center">
              💡 영역을 클릭하면 해당 감성으로 필터링됩니다
            </p>
          </div>

          {/* 카테고리 분포 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">
              카테고리 분포 (Treemap)
              {(selectedCompany || selectedCategory || selectedSentiment) && (
                <span className="text-sm text-gray-400 ml-2">(필터링됨)</span>
              )}
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <Treemap
                data={categoryData}
                dataKey="size"
                aspectRatio={4 / 3}
                stroke="#fff"
                fill="#8884d8"
                content={({ x, y, width, height, index, name }) => {
                  if (typeof index === 'number' && categoryData[index]) {
                    return (
                      <g
                        onClick={() => setSelectedCategory(name as string)}
                        style={{ cursor: 'pointer' }}
                      >
                        <rect
                          x={x}
                          y={y}
                          width={width}
                          height={height}
                          style={{
                            fill: COLORS[index % COLORS.length],
                            stroke: '#fff',
                            strokeWidth: 2,
                          }}
                        />
                        {width > 50 && height > 30 && (
                          <text
                            x={(x || 0) + (width || 0) / 2}
                            y={(y || 0) + (height || 0) / 2}
                            textAnchor="middle"
                            fill="#fff"
                            fontSize={12}
                          >
                            {name}
                          </text>
                        )}
                      </g>
                    );
                  }
                  return <g />;
                }}
              />
            </ResponsiveContainer>
            <p className="text-xs text-gray-400 mt-2 text-center">
              💡 영역을 클릭하면 해당 카테고리로 필터링됩니다
            </p>
          </div>

          {/* 워드클라우드 */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">주요 키워드 (상위 30개)</h2>
            <div className="flex flex-wrap gap-2 max-h-[300px] overflow-y-auto">
              {topWords.map((word, index) => (
                <span
                  key={index}
                  className="bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded text-sm cursor-default"
                  style={{
                    fontSize: `${Math.min(12 + word.value / 10, 24)}px`,
                  }}
                >
                  {word.text} ({word.value})
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top 10 Influential Comments */}
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8">
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">Top 10 영향력 있는 댓글 (답글 수 기준)</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-700">
              <thead>
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">순위</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">댓글</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">작성자</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">답글 수</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">감성</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-400 uppercase">기관</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {statistics.top_influential_comments.map((comment, index) => (
                  <tr key={comment.id} className="hover:bg-gray-700">
                    <td className="px-4 py-3 text-sm">{index + 1}</td>
                    <td className="px-4 py-3 text-sm max-w-md truncate">{comment.comment}</td>
                    <td className="px-4 py-3 text-sm">{comment.username}</td>
                    <td className="px-4 py-3 text-sm">{comment.reply_count}</td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className="px-2 py-1 rounded text-xs"
                        style={{
                          backgroundColor:
                            SENTIMENT_COLORS[comment.sentiment.toString() as keyof typeof SENTIMENT_COLORS],
                        }}
                      >
                        {SENTIMENT_LABELS[comment.sentiment.toString()]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">{comment.companies || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-bold mb-4">
            댓글 목록 ({filteredComments.length}개)
          </h2>
          <div className="space-y-4 max-h-[600px] overflow-y-auto">
            {filteredComments.slice(0, 100).map((comment) => (
              <div
                key={comment.id}
                className="bg-gray-700 rounded p-4 hover:bg-gray-600 transition-colors"
                style={{ marginLeft: `${comment.depth * 20}px` }}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-semibold">{comment.username}</span>
                      <span className="text-xs text-gray-400">{comment.date}</span>
                      {comment.is_reply && (
                        <span className="text-xs bg-blue-600 px-2 py-1 rounded">답글</span>
                      )}
                    </div>
                    <p className="text-sm mb-2">{comment.comment}</p>
                    <div className="flex items-center gap-2 text-xs">
                      {comment.companies && (
                        <span className="bg-purple-600 px-2 py-1 rounded">
                          {comment.companies}
                        </span>
                      )}
                      {comment.main_category && (
                        <span className="bg-green-600 px-2 py-1 rounded">
                          {comment.main_category.split(';')[0]}
                        </span>
                      )}
                      <span
                        className="px-2 py-1 rounded"
                        style={{
                          backgroundColor:
                            SENTIMENT_COLORS[comment.sentiment.toString() as keyof typeof SENTIMENT_COLORS],
                        }}
                      >
                        {SENTIMENT_LABELS[comment.sentiment.toString()]}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filteredComments.length > 100 && (
              <div className="text-center text-gray-400 py-4">
                처음 100개 댓글만 표시됩니다. (총 {filteredComments.length}개)
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
