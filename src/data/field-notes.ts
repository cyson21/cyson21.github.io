import narratives from './professional-case-narratives.json';

interface Flow {
  label?: string;
  steps: readonly string[];
}
interface CaseDisplay {
  anchor: string;
  slug: string;
  title: string;
  titleParts?: readonly [string, string];
  category: string;
  flowTitle: string;
  flows: readonly Flow[];
}

const displayOrder: readonly CaseDisplay[] = [
  {
    anchor: 'work-purchase',
    slug: 'order-payment',
    title: '동시 요청에서 발생한 결제 오류',
    category: '동시성 · 트랜잭션',
    flowTitle: '결제 요청 처리 순서',
    flows: [
      { label: '수정 전', steps: ['상태 저장 요청', '결제 호출', '상태 조회 실패'] },
      { label: '수정 후', steps: ['상태 저장 요청', '상태 커밋', '결제 호출'] },
    ],
  },
  {
    anchor: 'work-batch',
    slug: 'batch-operations',
    title: '배치 중복 실행과 누락 감지',
    category: '배치 운영 · Redis',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['고객사별 배치 예정 목록', '실제 실행 이력과 대조', '누락·미수신을 구분해 표시'] }],
  },
  {
    anchor: 'work-policy',
    slug: 'settings-state',
    title: '작업 시작 후 바뀌던 설정',
    category: '상태 검증 · 데이터 갱신',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['최종 저장 요청', '서버에서 작업 이력 재조회', '작업이 시작됐으면 차단 · 아니면 저장'] }],
  },
  {
    anchor: 'work-identity',
    slug: 'group-records',
    title: '그룹별 사용자 기록이 뒤섞인 문제',
    titleParts: ['그룹별 사용자 기록이', '뒤섞인 문제'],
    category: '데이터 모델링 · QueryDSL',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['사용자 ID + 그룹 유형', '그룹별 조회·선택 삭제', '목록과 총건수에 공통 필터'] }],
  },
  {
    anchor: 'work-messaging',
    slug: 'message-delivery',
    title: '발송이 늦어도 실패로 잘못 표시하지 않기',
    category: '메시징 · RabbitMQ',
    flowTitle: '처리 흐름',
    flows: [{ steps: ['요청 접수 · HTTP 202', 'RabbitMQ로 발송 처리', '별도 결과 큐로 최종 이력 갱신'] }],
  },
];

const allNarratives = [...narratives.sheets.flatMap(({ cases }) => cases), narratives.messaging];

export const fieldNotes = displayOrder.map((display) => {
  const narrative = allNarratives.find(({ anchor }) => anchor === display.anchor);
  if (!narrative) throw new Error(`Missing public case: ${display.anchor}`);
  return {
    ...narrative,
    ...display,
    path: `/field-notes/${display.slug}/`,
    evidencePath: `/portfolio/cases.html#${display.anchor}`,
  };
});
