# SEO, Social Media & Paid Ads Cloud Autopilot (`seo-ads-social-cloud`)

100% Cloud Automation Stack yang berjalan penuh di **Railway Cloud + GitHub** untuk mengatur **SEO organik, publikasi konten sosial media, dan optimasi iklan berbayar (Paid Ads ROAS/CPA)** secara otomatis dan terjadwal (`Asia/Jakarta` WIB) — **tanpa dependensi lokal PC sama sekali**.

## Arsitektur Live Railway Cluster (`chic-stillness`)

| Service | Sumber Template / Repo | Fungsi Otomatis |
|---|---|---|
| **seo-ads-autopilot** | Repo GitHub ini (`Dockerfile` Node 22) | Control Plane, Penjadwal Cron WIB, Audit Teknis SEO HTML/Schema, Paid Ads ROAS Guardrail, & 1-Click n8n Workflow Bootstrapper |
| **n8n** | Railway Template `MRazvG` (`n8nio/n8n`) | Eksekutor visual 8 workflow cloud (`Claude Opus 4.6`, Meta Graph API v25.0, YouTube, X, LinkedIn, TikTok) |
| **Postgres** | Railway Template `MRazvG` (`postgres-ssl`) | Penyimpanan persisten cloud untuk n8n + tabel histori `seo_automation_briefs`, `paid_ads_optimization_log`, `social_schedule_log`, `viral_trends_radar` |
| **AdClaw** | Railway Verified Template `adclaw` (`Citedy/adclaw`) | Multi-agent AI marketing console dengan 130+ skill SEO, riset kompetitor, copy iklan, & jadwal sosial |
| **SerpBear** | Railway Template `serpbear` (`towfiqi/serpbear`) | Pelacak ranking keyword Google harian otomatis + integrasi Google Search Console |
| **OpenSERP** | Railway Template `openserp` (`karust/openserp`) | API pencarian live Google, Bing, & DuckDuckGo tanpa biaya per-query |

## Jadwal Otomatis Harian (`Asia/Jakarta` WIB)

- **05:30 WIB** — Audit SEO Teknis (`<title>`, meta description, canonical, OpenGraph, JSON-LD schema, `robots.txt`, `sitemap.xml`) + cek ranking live via `OpenSERP` + sinkronisasi `SerpBear`.
- **07:07, 12:07, 18:07, 21:07 WIB** — Rotasi deterministik **8 Pilar Konten Sosial Media** (0% penalti link di caption + link otomatis di komentar pertama).
- **08:30, 14:30, 20:30 WIB** — Evaluasi otomatis **Paid Ads Guardrail** (Pause AdSet boncos tanpa konversi, Refresh kreatif yang mengalami ad fatigue, Scale `+15%` untuk AdSet ROAS tinggi).
- **23:00 WIB** — Closed-loop self-learning dari Meta Graph API v25.0 (`reactions + comments*4 + shares*8`) ke direktif SEO & Ads hari berikutnya.

## Struktur Folder Workflow n8n (`workflows/`)

Seluruh LLM distandarisasi ke **`claude-opus-4-6`** (`needsFallback: false`, `autoFix: false`) tanpa perintah lokal (`executeCommand` = 0):

1. `workflows/01-seo-automation/`
   - `01-daily-seo-serp-and-content-architect.json`
   - `02-article-to-social-seo-repurposer.json`
2. `workflows/02-social-media-autopilot/`
   - `03-viral-content-radar-pro-opus.json`
   - `04-flowscribe-4platform-publisher-opus.json`
   - `05-trends-to-instagram-meta-graph-opus.json`
   - `06-youtube-shorts-meta-reels-crosspost-opus.json`
3. `workflows/03-paid-ads-optimizer/`
   - `07-meta-google-tiktok-ads-roas-guardrail.json`
4. `workflows/04-analytics-feedback-loop/`
   - `08-closed-loop-seo-ads-social-insights.json`

## Endpoint API

- `GET /` — Cloud Command Center Dashboard
- `GET /healthz` — Railway Healthcheck (`200 OK`)
- `GET /api/status` — Status real-time seluruh 5 service pendamping di cluster Railway + jadwal cron berikutnya
- `GET /api/workflows` — Daftar 8 workflow n8n terbundel
- `POST /api/seo/audit` — Jalankan audit SEO + cek SERP untuk domain & keyword
- `POST /api/ads/optimize` — Evaluasi ROAS/CPA/Fatigue kampanye iklan
- `POST /api/social/dispatch` — Trigger slot konten sosial media
- `POST /api/n8n/bootstrap` — Import otomatis seluruh 8 workflow ke instance n8n Railway (`active: false` hingga kredensial diverifikasi)
