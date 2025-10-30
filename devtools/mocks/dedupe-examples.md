# Dedupe scoring example

| Method | Body size | Headers | Name | Score |
| --- | --- | --- | --- | --- |
| GET /users/{id} | 0 | 0 | `List` | 0.00 |
| DELETE /users/{id} | 0 | 1 | `Remove` | 1.20 |
| PATCH /users/{id} {"name":"New"} | 17 | 1 | `Update profile` | 6.70 |

`PATCH` wins due to method weight (3), log-scaled body size, body key bonus, and descriptive name bonus. Other scripts are marked as duplicates but remain reviewable via the UI override list.
