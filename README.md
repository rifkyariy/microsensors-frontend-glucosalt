# GlucosAlt Frontend

A modern Next.js 15 frontend application for the GlucosAlt health monitoring system, featuring real-time health metrics visualization, PPG waveform analytics, BMI tracking, and diet management.

## Features

- **Real-time Health Dashboard**: Live heart rate and SpO2 monitoring with animated graphs
- **PPG Waveform Analytics**: Visualize and analyze raw photoplethysmography data
- **BMI Tracking**: Interactive BMI history with trend analysis
- **Diet Logging**: Meal tracking with nutritional information
- **Responsive Design**: Beautiful UI with Tailwind CSS and shadcn/ui components
- **Server-Sent Events**: Real-time data streaming from backend
- **Authentication**: Secure user login and registration

## Prerequisites

- Node.js 18+ and npm
- Backend API running (see `../backend/README.md`)
- Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation

1. **Clone the repository**:
```bash
git clone <repository-url>
cd GlucosAlt/frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment variables**:

Create a `.env.local` file in the frontend directory:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3067

# Supabase Configuration (for authentication)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

For production:
```env
NEXT_PUBLIC_API_URL=https://api-glucosalt.heretichydra.xyz
```

## Running the Application

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:3066`

### Production Build
```bash
npm run build
npm run start
```

### Linting
```bash
npm run lint
```

## Pages and Features

### Main Dashboard (`/`)

The landing page and main dashboard featuring:

- **Hero Section**: Overview of GlucosAlt health monitoring system
- **Live Health Metrics**: Real-time heart rate and SpO2 with animated line charts
  - Rolling 20-sample history window
  - Color-coded status indicators (Normal/High/Low)
  - Pulsing live indicators when connected
  - Gradient backgrounds for visual appeal
- **Quick Stats**: BMI, average heart rate, blood oxygen, total meals
- **About Section**: Feature highlights and technology stack
- **Navigation**: Quick access to Analytics and other sections

### PPG Analytics (`/analytics/raw`)

Advanced waveform analysis page:

- **PPG Record Selector**: Browse historical PPG data records
- **Three Visualization Charts**:
  - **IR Waveform**: Infrared LED signal (100 samples)
  - **Red Waveform**: Red LED signal (100 samples)
  - **Combined Overlay**: Both signals on one chart for comparison
- **Signal Statistics**: Mean, min, max, standard deviation
- **Export Functionality**: Download raw data as JSON
- **Time Range Selection**: View data from last 7 days
- **Record Details**: Timestamp, device ID, sample count

### Login (`/login`)

User authentication page with:
- Email and password login
- Error handling
- Redirect to dashboard on success

### Register (`/register`)

New user registration with:
- Email, password, name
- Optional: age, gender, height
- Automatic login after registration

## UI Components

### Custom Components

**LiveHealthMetrics** (`components/live-health-metrics.tsx`)
- Real-time SSE connection to backend
- Animated Recharts line graphs
- Rolling data history
- Connection status indicators
- Error handling and reconnection

### shadcn/ui Components

Pre-built, customizable components:
- `Button`: Interactive buttons with variants
- `Card`: Container components with header/content/footer
- `Form`: Form validation and inputs
- `Input`: Text input fields
- `Label`: Form labels
- `Badge`: Status badges

## API Integration

### API Client (`lib/api/client.ts`)

Centralized API client with methods:

```typescript
// Health Metrics
getLatestHealth(userId: string)
getHealthStats(userId: string, days?: number)
getPpgData(userId: string, start?: string, limit?: number)
createHealthMetric(data: HealthMetric)

// BMI
getLatestBMI(userId: string)
getBMIHistory(userId: string)
createBMI(data: { user_id: string; weight: number })
syncBMI(userId: string)

// Diet
getDietRecords(userId: string, startDate?: string, endDate?: string)
getDietStats(userId: string, days?: number)
createDiet(data: DietRecord)

// Authentication
login(email: string, password: string)
register(userData: RegisterData)
```

### Server-Sent Events

Real-time health metrics streaming:

```typescript
const eventSource = new EventSource(
  `${API_URL}/health/stream/${userId}`
);

eventSource.onmessage = (event) => {
  const data = JSON.parse(event.data);
  // Update UI with new metrics
};
```

## Data Visualization

### Recharts Integration

**Live Health Graphs**:
```tsx
<LineChart width={300} height={80} data={heartRateHistory}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="time" hide />
  <YAxis domain={[40, 120]} hide />
  <Tooltip />
  <Line 
    type="monotone" 
    dataKey="value" 
    stroke="#ef4444" 
    strokeWidth={2}
    dot={false}
    isAnimationActive={true}
  />
</LineChart>
```

**PPG Waveforms**:
- Smooth line interpolation
- Responsive container
- Custom tooltips
- Gradient fills
- Synchronized axes for comparison

## Styling

### Tailwind CSS 4

Custom configuration with:
- Custom colors and gradients
- Animation utilities
- Responsive breakpoints
- Dark mode support (ready)

### Custom Animations

```css
@keyframes pulse-glow {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.8; transform: scale(1.05); }
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes shimmer {
  0% { background-position: -1000px 0; }
  100% { background-position: 1000px 0; }
}
```

## Authentication

### Auth Provider (`lib/providers/auth-provider.tsx`)

Context-based authentication:
```tsx
const { user, login, logout, register } = useAuth();
```

### Protected Routes

Middleware checks authentication status:
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const user = getUserFromSession(request);
  if (!user && !isPublicRoute(request.nextUrl.pathname)) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
}
```

## Responsive Design

Mobile-first approach with breakpoints:
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

Key responsive features:
- Collapsible navigation
- Stacked layouts on mobile
- Touch-friendly controls
- Optimized chart sizes

## Testing

### Run Tests
```bash
npm run test
```

### Type Checking
```bash
npm run type-check
```

### Manual Testing Checklist

- [ ] Login/Logout flow
- [ ] Real-time metrics update
- [ ] PPG chart visualization
- [ ] BMI calculation accuracy
- [ ] Diet record creation
- [ ] Responsive layout on mobile
- [ ] SSE reconnection on disconnect

## Deployment

### Vercel (Recommended)

1. **Connect Repository**:
   - Import project to Vercel
   - Configure environment variables

2. **Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL=https://api-glucosalt.heretichydra.xyz
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

3. **Deploy**:
   ```bash
   vercel --prod
   ```

### Docker Deployment

```dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

# Build application
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static

EXPOSE 3000
CMD ["node", "server.js"]
```

### Static Export

For static hosting (limited features):
```bash
npm run build
npm run export
```

**Note**: SSE won't work with static export; requires server runtime.

## Project Structure

```
frontend/
├── app/
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Main dashboard
│   ├── login/
│   │   └── page.tsx          # Login page
│   ├── register/
│   │   └── page.tsx          # Register page
│   └── analytics/
│       └── raw/
│           └── page.tsx      # PPG analytics
├── components/
│   ├── live-health-metrics.tsx  # Real-time metrics component
│   └── ui/                      # shadcn/ui components
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── form.tsx
│       ├── input.tsx
│       └── label.tsx
├── lib/
│   ├── utils.ts              # Utility functions
│   ├── api/
│   │   └── client.ts         # API client
│   ├── hooks/
│   │   └── use-api.ts        # Custom hooks
│   ├── providers/
│   │   ├── auth-provider.tsx # Auth context
│   │   └── query-provider.tsx # React Query
│   └── supabase/
│       ├── client.ts         # Supabase client
│       └── server.ts         # Server-side Supabase
├── public/                   # Static assets
├── middleware.ts             # Auth middleware
├── next.config.ts            # Next.js config
├── tailwind.config.ts        # Tailwind config
├── components.json           # shadcn/ui config
└── package.json
```

## Key Features Explained

### Real-time Health Monitoring

Uses Server-Sent Events for live updates:
1. Component establishes SSE connection to backend
2. Backend streams new health metrics as they arrive from ESP32
3. Frontend updates charts and displays in real-time
4. Automatic reconnection on connection loss

### PPG Analytics

Complete waveform analysis pipeline:
1. ESP32 sends 100 samples (1 second at 100Hz) of IR and Red LED data
2. Backend stores in InfluxDB `ppg_raw` measurement
3. Frontend fetches via `/health/ppg/:userId` endpoint
4. Recharts visualizes waveforms with statistics
5. Export allows data analysis in external tools (MATLAB, Python)

### BMI Sync Feature

Handles height updates gracefully:
1. User updates height in profile
2. Click "Sync BMI Records" button
3. Backend recalculates all historical BMI values
4. New BMI = weight / height² (height in meters)
5. History graph updates with corrected values

## Troubleshooting

### Common Issues

1. **"Cannot connect to API"**:
   - Check backend is running on port 3067
   - Verify `NEXT_PUBLIC_API_URL` in `.env.local`
   - Check CORS settings in backend

2. **"No live data showing"**:
   - Ensure ESP32 is connected and sending data
   - Check SSE connection in Network tab
   - Verify user ID matches ESP32 configuration

3. **"PPG charts show no data"**:
   - Wait for ESP32 to send PPG data
   - Check backend logs for PPG storage confirmation
   - Verify InfluxDB `ppg_raw` measurement exists

4. **"Build fails"**:
   - Clear `.next` directory: `rm -rf .next`
   - Delete `node_modules`: `rm -rf node_modules`
   - Reinstall: `npm install`
   - Rebuild: `npm run build`

### Debug Mode

Enable verbose logging:
```typescript
// lib/api/client.ts
const DEBUG = true;

if (DEBUG) {
  console.log('API Request:', endpoint, options);
  console.log('API Response:', data);
}
```

## Configuration

### Custom API Hooks

```typescript
// lib/hooks/use-api.ts
import { useQuery } from '@tanstack/react-query';

export function useLatestHealth(userId: string) {
  return useQuery({
    queryKey: ['health', userId],
    queryFn: () => api.getLatestHealth(userId),
    refetchInterval: 5000, // Refresh every 5 seconds
  });
}
```

### Chart Customization

Modify chart appearance in components:
```typescript
// Adjust colors, sizes, animations
<LineChart width={400} height={200}>
  <Line 
    stroke="#your-color" 
    strokeWidth={3}
    animationDuration={500}
  />
</LineChart>
```

## Performance Optimization

- **Server Components**: Default for better performance
- **Code Splitting**: Automatic with Next.js
- **Image Optimization**: Use `next/image` component
- **Lazy Loading**: Dynamic imports for heavy components
- **React Query Caching**: Reduces API calls

```typescript
// Example: Lazy load analytics page
const AnalyticsPage = dynamic(() => import('./analytics/raw/page'), {
  loading: () => <Spinner />,
  ssr: false,
});
```

## Browser Support

- Chrome/Edge 90+
- Firefox 88+
- Safari 14+
- Opera 76+

**Required Features**:
- ES2020+ support
- EventSource API (for SSE)
- CSS Grid and Flexbox
- WebSocket (future feature)

## License

[Your License Here]

## Contributing

1. Fork the repository
2. Create a feature branch
3. Follow code style guidelines
4. Write tests for new features
5. Submit a Pull Request

## Support

For issues and questions:
- Check troubleshooting section
- Review backend `README.md` for API issues
- Check GitHub Issues
- Contact: [Your Contact Info]

## Acknowledgments

- Next.js and React teams
- Vercel for hosting platform
- shadcn/ui for beautiful components
- Recharts for visualization library
- Tailwind CSS for styling system
- Lucide React for icons
