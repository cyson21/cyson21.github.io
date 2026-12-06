---
order: 2
featured: true
publicationState: public
name: Enterprise Policy RAG
domain: AI
eyebrow: 권한 기반 RAG
listSummary: 열람 권한이 있는 사내 규정만 검색하고, 근거가 없으면 답변을 거절하는 RAG 백엔드입니다.
summary: >-
  규정 문서를 검색하기 전에 사용자 권한을 확인하고, 근거가 없으면 답변을 거절하는 RAG 개인 프로젝트입니다. FastAPI 백엔드와 React 관리 화면을 구현했습니다.
cardEvidence:
  implementation: 벡터 검색을 하기 전에 워크스페이스, 작성자, 공개 범위, 부서 조건으로 먼저 걸러 냅니다.
  result: 메모리·가짜 임베딩 테스트에서 문서 5건 중 허용된 3건을 반환하고, 근거 없는 API 요청이 insufficient_evidence로 거절되는지 확인했습니다.
period: 2026.05–2026.06
role: 개인 프로젝트 · FastAPI 백엔드·React 관리 화면 구현
stack:
  - Python
  - FastAPI
  - React
  - PostgreSQL
  - pgvector
  - OpenAI 연동 어댑터
problemTitle: 열람 권한과 답변 근거를 확인하는 사내 검색
problem: 사내 문서가 권한 밖에 노출되거나 검색 근거 없이 답변이 생성되는 문제를 막았습니다.
responsibilities:
  - 문서 등록·분할, 권한별 검색, 답변·거절 API
  - 저장소·모델 분리와 회귀 테스트, PostgreSQL·pgvector와 OpenAI 선택 연동
  - 검색 결과·문서 관리·질문 이력을 보는 관리 화면과 정적 데모
flow:
  normal:
    - 문서 등록·분할
    - 권한으로 먼저 거르기
    - 관련 문단 검색
    - 출처를 붙여 답변
    - 질의 로그 기록
  failure:
    - 볼 권한 없는 문서가 후보에 섞임
    - 관련 문서가 하나도 없음
    - 출처 목록에 권한 밖 문서가 포함될 위험
  recovery:
    - 검색 전에 권한 필터
    - 근거 없으면 거절
    - 권한 확인을 거친 검색 결과로 출처 구성
signals:
  - label: 권한 검색
    expression: 문서 5건 검색
    result: 볼 수 있는 3건만 반환
    tone: success
    source: test_retrieval_permissions.py::test_retrieval_allows_public_owner_and_department_documents_only
    sourceUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_retrieval_permissions.py
  - label: 답변 거절
    expression: 관련 문서 없음
    result: 답변하지 않고 거절
    tone: warning
    source: test_answer_api.py::test_answer_api_refuses_when_no_evidence_is_available
    sourceUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_answer_api.py
  - label: 출처 범위
    expression: 접근 권한 없는 부서 문서
    result: 응답 출처 목록에 포함되지 않음
    tone: danger
    source: test_answer_api.py::test_answer_api_keeps_retrieval_permission_filter_for_citations
    sourceUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_answer_api.py
decisions:
  - title: 권한 확인은 검색 전에
    choice: 볼 수 있는 문서만 검색 후보에 올립니다.
    alternative: 전부 검색한 뒤 답변 단계에서 거르기
    reason: 나중에 거르면 이미 모델 입력에 들어간 뒤입니다. 모델이 한 번이라도 본 내용은 답변에 새어 나올 수 있습니다.
  - title: 근거 없으면 답하지 않기
    choice: 인용할 문서가 없으면 답변과 출처가 빈 거절 응답을 돌려줍니다.
    alternative: 모델이 일반 상식으로 답하게 두기
    reason: 사내 규정 질문에 출처 없는 답이 나오면 맞는지 확인할 방법이 없습니다.
  - title: 외부 의존성 분리
    choice: 모델과 저장소를 인터페이스로 분리했습니다.
    alternative: OpenAI API와 pgvector를 서비스 코드에서 바로 호출
    reason: 테스트는 가짜 모델로 빠르게 돌리고, 실제 모델 연동은 따로 확인하고 싶었습니다.
protectionRules:
  - 워크스페이스·소유자·부서 권한으로 검색 후보와 출처 제한
  - 검색 근거가 없으면 답변 거절
  - 기본 실행은 메모리 저장소와 가짜 모델 사용
codeEvidence:
  - symbol: RetrievalService.retrieve
    displayPath: app/retrieval.py
    sourceUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/app/retrieval.py
    excerpt: |
      access_reason = _access_reason(chunk, query)
      if access_reason is None:
          continue
    proves: 저장소에서 한 번 거른 뒤에도 워크스페이스, 작성자, 부서 권한을 다시 확인합니다.
    testName: test_retrieval_allows_public_owner_and_department_documents_only
    testPath: tests/test_retrieval_permissions.py
    testUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_retrieval_permissions.py
  - symbol: AnswerService.answer
    displayPath: app/answer.py
    sourceUrl: https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/app/answer.py
    excerpt: |
      if not citations:
          return AnswerResponse(
              query=query.query,
              answer=None,
              citations=[],
              refusal_reason="insufficient_evidence",
          )
    proves: 인용할 문서가 없으면 답변과 출처를 비우고 insufficient_evidence를 돌려줍니다.
    testName: test_answer_api_refuses_when_no_evidence_is_available
    testPath: tests/test_answer_api.py
    testUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_answer_api.py
  - symbol: PostgresPolicyRepository.search_candidate_chunks
    displayPath: app/repository.py
    sourceUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/app/repository.py
    excerpt: |
      WHERE c.workspace_id = %s
        AND d.indexing_status = 'ready'
        AND (
          d.owner_user_id = %s
          OR d.visibility = 'public'
          OR (d.visibility = 'department' AND d.department_ids && %s::text[])
        )
      ORDER BY c.embedding <=> %s::vector
    proves: 벡터 유사도로 정렬하기 전에 SQL WHERE 절에서 권한 조건부터 적용합니다.
    testName: test_postgres_repository_retrieval_filters_mixed_access_control_rows
    testPath: tests/test_postgres_repository_integration.py
    testUrl: >-
      https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_postgres_repository_integration.py
verification:
  - title: 문서 열람 권한 판별
    layer: unit
    method: 메모리 저장소·가짜 임베딩과 공개·소유자·부서 권한이 다른 문서 5건을 사용합니다.
    result: 볼 수 있는 3건만 나옵니다.
    sources:
      - label: test_retrieval_allows_public_owner_and_department_documents_only
        url: >-
          https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_retrieval_permissions.py#L46
    evidenceStatus: local-rerun
  - title: 권한 없는 문서는 답변 출처에서 제외
    layer: integration
    method: 예제 데이터로 실행한 답변 API에 재무 부서 사용자로 보안 사고 대응 문서를 찾는 질문을 보냅니다.
    result: 답변 API가 HTTP 200으로 응답했고, 출처 목록에 열람 권한이 없는 보안 사고 대응 문서가 포함되지 않았습니다.
    sources:
      - label: test_answer_api_keeps_retrieval_permission_filter_for_citations
        url: >-
          https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_answer_api.py#L40
    evidenceStatus: local-rerun
  - title: 검색 근거가 없는 질문
    layer: integration
    method: 메모리 저장소·가짜 모델을 사용한 답변 API에 검색 근거가 없는 질문을 보냅니다.
    result: insufficient_evidence로 거절합니다.
    sources:
      - label: test_answer_api_refuses_when_no_evidence_is_available
        url: >-
          https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_answer_api.py#L63
    evidenceStatus: local-rerun
  - title: PostgreSQL 검색 권한 필터
    layer: integration
    method: 선택 실행 PostgreSQL 테스트에서 권한이 다른 문서와 색인 대기 문서를 등록합니다.
    result: 기준 버전의 PostgreSQL CI에서 허용된 문서만 후보·검색 결과에 남는지 확인했습니다. 관리형 DB나 운영 OIDC·실제 OpenAI 검증은 아닙니다.
    sources:
      - label: test_postgres_repository_retrieval_filters_mixed_access_control_rows
        url: >-
          https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests/test_postgres_repository_integration.py#L62
    evidenceStatus: ci-record
  - title: 관리 화면 정적 빌드
    layer: static-demo
    method: 관리 화면을 정적 빌드로 띄워 봅니다.
    result: 고정 데이터로 검색 결과·출처·질문 이력을 보여 줍니다. 실제 백엔드 검색 결과는 아닙니다.
    sources:
      - label: 정적 web build·smoke workflow
        url: >-
          https://github.com/cyson21/enterprise-policy-rag/blob/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/.github/workflows/ci.yml
    evidenceStatus: ci-record
limitations:
  - 기본 실행은 메모리 저장소와 가짜 모델입니다. 실제 사내 인증·운영 OIDC·관리형 PostgreSQL·pgvector 연동, 실제 OpenAI 호출과 배포 결과는 검증하지 않았습니다.
  - 화면의 토큰 수와 비용은 글자 수로 어림잡은 값이라 실제 청구액과 다릅니다.
  - 고정 질문 평가는 권한·검색·출처 회귀 확인용입니다. 실제 모델의 답변 품질이나 RAG 검색 품질을 일반화할 수 없습니다.
  - 출처는 권한 확인을 거친 검색 결과에서 구성합니다. 생성 답변의 모든 문장이 출처에 근거하는지 자동 검증하는 기능은 없습니다.
next:
  - 사내 인증과 감사 로그를 붙이고, 실제 모델로 평가를 따로 쌓아 보려고 합니다.
links:
  github: https://github.com/cyson21/enterprise-policy-rag
  demo: https://cyson21.github.io/enterprise-policy-rag/
  adr: https://github.com/cyson21/enterprise-policy-rag/tree/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/docs/adr
  testReport: https://github.com/cyson21/enterprise-policy-rag/tree/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4/tests
visual:
  kind: image
  src: /media/rag-operations.jpg
  alt: 고정 데모 데이터로 권한별 검색 결과·출처·질문 이력을 보여 주는 정적 관리 화면
seo:
  title: Enterprise Policy RAG · 권한 필터를 적용한 규정 검색
  description: 메모리·가짜 모델과 PostgreSQL 어댑터 테스트로 권한 필터·근거 없는 질문의 거절을 확인한 RAG 프로젝트입니다.
updatedAt: '2026-11-10'
evidenceReview:
  commit: d5f71c1501d3b9582d2e801eb5c656daf2c21fb4
  sourceUrl: https://github.com/cyson21/enterprise-policy-rag/tree/d5f71c1501d3b9582d2e801eb5c656daf2c21fb4
  checkedAt: '2026-11-10'
  ciUrl: https://github.com/cyson21/enterprise-policy-rag/actions/runs/37869909842
  ciRunDate: '2026-10-09'
  scope: 근거 점검 당시 메모리·가짜 모델 테스트 121개를 재실행했습니다. PostgreSQL 테스트 3개는 기준 버전 CI의 실행 기록으로 확인했습니다.
---
테스트와 기본 실행은 메모리 저장소와 가짜 모델로 돌아갑니다. PostgreSQL, pgvector, OpenAI 연동은 설정을 켜면 동작하도록 따로 분리해 두었습니다.

검색 품질보다 "이 사람이 이 문서를 봐도 되는가"를 먼저 챙긴 사내 규정 RAG입니다.
