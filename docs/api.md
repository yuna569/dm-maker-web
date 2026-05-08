## API 목록

### 프로필/인플루언서 조회

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/profiles?status=미전송&search=...` | 미전송 인플루언서 목록 |
| `GET` | `/api/profiles?status=전송&read_status=...` | 전송 완료 목록 + 필터 |
| `GET` | `/api/profiles/{username}` | 프로필 상세 |

### 통계

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/stats` | 전체 리스트 수, 전송 완료 수, 긍정 응답 수 |

### 상태 변경

| Method | Path | 설명 |
|--------|------|------|
| `PATCH` | `/api/profiles/{username}/send-status` | 전송 상태 변경 (미전송→전송→사장님) |
| `PATCH` | `/api/profiles/{username}/read-status` | 읽음 상태 변경 (안읽음/읽음/긍정/부정) |
| `PATCH` | `/api/profiles/{username}/message-type` | 메시지 템플릿 타입 변경 (A/B/C) |

### 메시지

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/profiles/{username}/message?template_id=A` | 생성된 DM 메시지 조회 |
| `GET` | `/api/profiles/{username}/followup-message` | 추천 후속 메시지 조회 |

### 연락 이력

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/profiles/{username}/history` | 연락 이력 목록 |
| `POST` | `/api/profiles/{username}/history` | 연락 이력 추가 |

### 사업자

| Method | Path | 설명 |
|--------|------|------|
| `GET` | `/api/businesses?search=...` | 사업자 목록 (검색 포함) |
| `GET` | `/api/businesses/{id}` | 사업자 상세 |

---

## 페이지별 매핑

| 페이지 | 호출 API |
|--------|----------|
| `/unsent` | `GET /api/profiles?status=미전송` + `GET /api/stats` + `GET /api/profiles/{username}` + `GET /api/profiles/{username}/message` |
| `/sent` | `GET /api/profiles?status=전송&read_status=...` + `GET /api/stats` |
| `/sent/[id]` | `GET /api/profiles/{username}` + `GET /api/profiles/{username}/history` + `GET /api/profiles/{username}/followup-message` |
| `/buisness` | `GET /api/businesses` |

---

## 사용자 액션 -> API 호출

| 액션 | API |
|------|-----|
| 템플릿 선택 (A/B/C) | `PATCH .../message-type` + `GET .../message` |
| 전송완료/사장님/제외 버튼 | `PATCH .../send-status` |
| 읽음/안읽음 토글 | `PATCH .../read-status` |
| 긍정/부정/대기 응답 | `PATCH .../read-status` |
| 메시지 복사 | 클라이언트 전용 (clipboard) |
| 검색 | `GET /api/profiles?search=...` or `GET /api/businesses?search=...` |
