import SentPageView from "@/components/SentPageView";

export default function NegativePage() {
  return (
    <SentPageView
      emptyMessage="부정 답변 프로필이 없습니다."
      pageTitle="부정 답변"
      readStatusFilter={["읽음", "부정답변"]}
    />
  );
}
