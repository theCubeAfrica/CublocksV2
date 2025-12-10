# PostHog Analytics Setup for Investor Dashboard

## Overview

PostHog provides **privacy-first analytics** to track anonymous device usage and create beautiful graphs for investors. This shows them how many schools/students are using Cublocks globally.

## What Metrics Are Tracked (100% Anonymous)

### 📊 Device & Usage Metrics
- **Daily Active Users (DAU)** - Unique devices per day
- **Monthly Active Users (MAU)** - Unique devices per month
- **Session Duration** - Average time spent in app
- **Geographic Distribution** - Which countries (no cities/schools)
- **Platform Distribution** - Windows/macOS/Linux percentages

### 🎯 Feature Adoption

#### Main Process Events (posthog-node)
- `app_launched` - App starts (main process)
- `app_closed` - Clean shutdowns (main process)
- `device_connected` - Serial port connections
- `device_connection_failed` - Connection errors
- `blockly_code_generated` - Code generated from blocks
- `code_executed` - Code run on microcontroller
- `code_execution_failed` - Runtime errors

#### Renderer Process Events (posthog-js)
- `app_opened` - UI initialized (renderer process)
- `app_closed` - UI closed (renderer process)
- `locale_changed` - Language changed (geographic signal)
- Custom Scratch events (project saves, sprite creation, etc.)

### 🔒 Privacy Guarantees
✅ **NO PII collected** (no names, emails, IP addresses, schools)  
✅ **Anonymous device IDs** (hashed machine IDs)  
✅ **No user tracking** across sessions  
✅ **GDPR/COPPA/FERPA compliant**  
✅ **User opt-out available** (ENABLE_TELEMETRY=false)

---

## Setup Instructions

### Option 1: PostHog Cloud (Easiest - Free for <1M events/month)

1. **Sign up**: https://posthog.com/signup
2. **Create project**: "Cublocks Production"
3. **Get API key**: Project Settings → API Keys
4. **Configure Cublocks**:
   ```bash
   # In .env file
   POSTHOG_API_KEY=phc_YourAPIKeyHere
   POSTHOG_HOST=https://app.posthog.com
   ENABLE_TELEMETRY=true
   NODE_ENV=production
   ```

### Option 2: Self-Hosted (Recommended for China/Privacy)

**Why self-host?**
- ✅ Works in China (no firewall issues)
- ✅ Full data control (never leaves your servers)
- ✅ No vendor lock-in
- ✅ ~$20-50/month (DigitalOcean/AWS)

**Deploy to DigitalOcean** (10 minutes):
```bash
# 1. Create droplet (4GB RAM minimum)
ssh root@your-droplet-ip

# 2. Install Docker
curl -fsSL https://get.docker.com | sh

# 3. Install PostHog
curl -L https://raw.githubusercontent.com/PostHog/posthog/HEAD/docker-compose.yml -o docker-compose.yml
docker-compose up -d

# 4. Access PostHog at http://your-droplet-ip:8000
# Create admin account and get API key

# 5. Configure Cublocks
POSTHOG_API_KEY=phc_YourAPIKeyHere
POSTHOG_HOST=http://your-droplet-ip:8000  # Or use domain with HTTPS
```

---

## Creating Investor Dashboards

### Dashboard 1: Growth Overview

**Metrics to show**:
- DAU/MAU trend graph (last 90 days)
- Total unique devices (all-time)
- Active devices by country (map)
- Platform distribution (pie chart)

**How to create**:
1. Go to PostHog → Insights → New Insight
2. Select "Trends" chart type
3. Add event: `app_launched`
4. Group by: Daily
5. Date range: Last 90 days
6. Save as "Daily Active Users"

### Dashboard 2: Feature Engagement

**Metrics to show**:
- Code executions per day
- Device connection success rate
- Average session duration
- Error rate trend

**Example queries**:
```
Event: code_executed
Aggregation: Total count
Group by: Daily
```

```
Event: device_connected + device_connection_failed
Formula: (connected / (connected + failed)) * 100
Label: "Connection Success Rate"
```

### Dashboard 3: Geographic Reach

**Show investors where Cublocks is used**:
- World map with device count by country
- Top 10 countries by MAU
- Growth by region (month over month)

---

## Exporting Data for Reports

### CSV Export (Quarterly Reports)

```javascript
// In PostHog dashboard
1. Go to Insights → Your Chart
2. Click "..." → Export as CSV
3. Email to investors

// Or use API
curl -H "Authorization: Bearer $POSTHOG_API_KEY" \
  "https://app.posthog.com/api/projects/$PROJECT_ID/insights/trend/?events=[{\"id\":\"app_launched\"}]"
```

### PDF Reports (Monthly)

1. Create dashboard with 4-6 key charts
2. Use browser print → Save as PDF
3. Annotate with commentary (context for investors)

---

## Real-World Example Dashboard

### Investor Pitch Deck Slide

```
Cublocks User Growth (Q4 2024)

📈 10,500 Active Devices (+45% vs Q3)
🌍 Used in 23 Countries
⏱️ Avg Session: 27 minutes
💻 67% Windows, 22% macOS, 11% Linux
🎯 12,000+ Code Executions Daily

Top 5 Countries:
1. USA - 3,200 devices
2. China - 2,800 devices
3. Kenya - 1,500 devices
4. UK - 900 devices
5. Germany - 600 devices
```

---

## Troubleshooting

### Issue: No data appearing

**Check**:
1. `NODE_ENV=production` in .env (telemetry disabled in development)
2. `POSTHOG_API_KEY` is set correctly
3. `ENABLE_TELEMETRY=true`
4. App is actually running (not just development mode)

**Debug**:
```javascript
// Check logs in: AppData/Roaming/cublocks/logs/combined.log
[INFO] [main:telemetry] Telemetry initialized successfully
[DEBUG] [main:telemetry] Event tracked: app_launched
```

### Issue: Data from China not showing

**Solution**: Use self-hosted PostHog
- PostHog Cloud may be blocked by Great Firewall
- Self-hosted on your own server bypasses this
- Or: Data still saved locally, can be exported manually

### Issue: Too many events (hitting rate limits)

**Solution**: Reduce event frequency
```javascript
// In telemetry.js
flushAt: 50,  // Increase batch size (was 20)
flushInterval: 30000,  // Send every 30s (was 10s)
```

---

## Cost Estimates

### PostHog Cloud (Free Tier)
- **Free**: Up to 1M events/month
- **$0.00045/event** after 1M
- **Estimated**: 10,000 devices × 10 events/day = 3M events/month = ~$900/month

### Self-Hosted
- **DigitalOcean Droplet**: $40/month (4GB RAM)
- **Domain**: $12/year
- **SSL Certificate**: Free (Let's Encrypt)
- **Total**: ~$50/month for unlimited events

**Recommendation**: Start with PostHog Cloud (free), migrate to self-hosted when you hit 1M events.

---

## Privacy Compliance

### GDPR (Europe)
✅ Anonymous device IDs (no user tracking)  
✅ No personal data collected  
✅ Users can opt-out (ENABLE_TELEMETRY=false)  
✅ Data retention: 90 days (configurable)

### COPPA (USA - Children's Privacy)
✅ No age collection  
✅ No names, emails, or photos  
✅ No persistent identifiers tied to individuals  
✅ Parents can disable telemetry in settings

### FERPA (USA - Educational Records)
✅ No student information collected  
✅ No school names or locations  
✅ No grades or performance data  
✅ Anonymous usage only

---

## Next Steps

1. ✅ Install PostHog (cloud or self-hosted)
2. ✅ Configure .env with API keys
3. ✅ Deploy Cublocks to production
4. ⏳ Wait 7 days for data to accumulate
5. ⏳ Create investor dashboard
6. ⏳ Schedule monthly reports

**Questions?** Check logs at `AppData/Roaming/cublocks/logs/combined.log`
