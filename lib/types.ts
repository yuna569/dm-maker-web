export type MessageType = "A" | "B" | "C";
export type SendStatus = "미전송" | "전송" | "사장님";
export type ReadStatus = "안읽음" | "읽음" | "긍정답변" | "부정답변";

export type ProfileListItem = {
  business_category_name: string | null;
  followers_count: number | null;
  full_name: string | null;
  username: string;
};

export type SentProfileListItem = ProfileListItem & {
  read_status: ReadStatus | null;
  updated_at: string | null;
};

export type Stats = {
  positive_replies: number;
  sent_profiles: number;
  total_profiles: number;
};
