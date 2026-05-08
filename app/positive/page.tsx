import SentPageView from "@/components/SentPageView";

export default function PositivePage() {
  return (
    <SentPageView
      emptyMessage="긍정 답변 프로필이 없습니다."
      pageTitle="긍정 답변"
      readStatusFilter="긍정답변"
    />
  );
}
