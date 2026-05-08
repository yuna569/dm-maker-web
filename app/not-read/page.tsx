import SentPageView from "@/components/SentPageView";

export default function NotReadPage() {
  return (
    <SentPageView
      emptyMessage="안읽음 프로필이 없습니다."
      pageTitle="안읽음"
      readStatusFilter="안읽음"
    />
  );
}
