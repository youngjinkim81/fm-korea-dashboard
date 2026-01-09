# FM Korea 댓글 분석 대시보드

한국 독립 AI 파운데이션 모델 프로젝트에 대한 여론 분석 대시보드

## 프로젝트 개요

- **원본 URL**: https://www.fmkorea.com/best/9359644173
- **총 댓글 수**: 1,013개
- **분석 기능**:
  - 회사/정부 언급 감지 (SK텔레콤, 네이버, upstage, NC, LG, 정부)
  - 이슈 분류 (2단계: 대분류/소분류)
  - 감성 분석 (1-5점 척도)
  - 영향력 분석 (답글 수 기준 Top 10)

## 기술 스택

- **프레임워크**: Next.js 16 (App Router)
- **스타일링**: Tailwind CSS 4
- **차트**: Recharts
- **언어**: TypeScript

## 로컬 실행

```bash
# 패키지 설치
npm install

# 개발 서버 실행
npm run dev

# 빌드
npm run build
```

## 배포

이 프로젝트는 Vercel에서 정적 사이트로 배포됩니다.

```bash
# Vercel CLI로 배포
vercel
```

## 기능

### 1. 필터링
- 회사별 필터
- 카테고리별 필터
- 감성별 필터

### 2. 차트 시각화
- 회사별 언급 횟수 (Bar Chart)
- 감성 분포 (Pie Chart)
- 카테고리 분포 (Treemap)
- 주요 키워드 (Word Cloud)

### 3. 데이터 분석
- Top 10 영향력 있는 댓글
- 댓글 목록 (필터링 가능)

## 데이터 파일

- `public/analyzed_comments.json`: 분석된 전체 댓글 (1,013개)
- `public/statistics.json`: 통계 데이터
- `public/wordcloud_data.json`: 워드클라우드 데이터

## 라이선스

ISC
