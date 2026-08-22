# ShareShop Development Guide

This guide will help you extend ShareShop with new features and components.

## Project Structure Overview

```
ShareShop/
├── app/                 # Next.js 14 App Router pages
├── components/          # Reusable React components
├── hooks/               # Custom React hooks
├── types/               # TypeScript type definitions
├── utils/               # Utility functions
├── services/            # API and data services
├── stores/              # Zustand state management
├── styles/              # Global CSS and Tailwind config
├── constants/           # Application constants
├── public/              # Static assets
└── .env.local          # Environment variables (create this)
```

## Quick Start Commands

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Type check
npm run type-check

# Lint code
npm run lint
```

## Adding a New Page

### 1. Create the Page File
Create a new directory under `/app` with a `page.tsx` file:

```typescript
// app/new-feature/page.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';

export default function NewFeaturePage() {
  return (
    <motion.div
      className="w-full h-full p-4 sm:p-6 md:p-8 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gradient mb-2">New Feature</h1>
        <p className="text-dark-text-secondary">Description here</p>
      </div>

      {/* Your content */}
    </motion.div>
  );
}
```

### 2. Add Navigation Link
Update `/components/Layout/Sidebar.tsx`:

```typescript
const navItems = [
  // ... existing items
  {
    label: 'New Feature',
    href: '/new-feature',
    icon: FiStar, // Choose an icon from react-icons/fi
    category: 'tools',
  },
];
```

## Adding a New Component

### 1. Create Component File
```typescript
// components/MyFeature/MyComponent.tsx
'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface MyComponentProps {
  title: string;
  data?: any[];
}

export default function MyComponent({ title, data }: MyComponentProps) {
  return (
    <motion.div
      className="card p-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <h2 className="text-xl font-bold mb-4">{title}</h2>
      {/* Component content */}
    </motion.div>
  );
}
```

## Adding Data Fetching

### 1. Create a Hook
```typescript
// hooks/useMyData.ts
import { useQuery } from '@tanstack/react-query';
import { MyDataType } from '@/types';

const fetchMyData = async (): Promise<MyDataType[]> => {
  // Replace with real API call
  const response = await fetch('/api/my-data');
  return response.json();
};

export const useMyData = () => {
  return useQuery({
    queryKey: ['my-data'],
    queryFn: fetchMyData,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
};
```

### 2. Use in Component
```typescript
const { data, isLoading, error } = useMyData();

if (isLoading) return <LoadingState />;
if (error) return <ErrorState />;

return <div>{/* Render data */}</div>;
```

## Adding Types

Add new types to `/types/index.ts`:

```typescript
export interface MyNewType {
  id: string;
  name: string;
  value: number;
  createdAt: number;
}
```

## Adding Utility Functions

Add functions to `/utils/formatting.ts` or create new files:

```typescript
// utils/myUtils.ts
export const myFunction = (input: string): string => {
  // Implementation
  return result;
};
```

## Styling Patterns

### Using Tailwind Classes
```typescript
<div className="card p-6 hover:bg-dark-surface transition-colors">
  {/* Content */}
</div>
```

### Custom CSS Classes
Available in `/styles/globals.css`:

```css
.card              /* Card container */
.btn-primary       /* Primary button */
.input             /* Input field */
.badge             /* Badge element */
.text-gradient     /* Gradient text */
.chart-container   /* Chart wrapper */
```

### Animation Classes
```typescript
<motion.div
  initial={{ opacity: 0, y: 20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.4, ease: 'easeOut' }}
>
```

## Common Patterns

### Loading States
```typescript
if (isLoading) {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-6 bg-dark-surface-2 rounded w-32" />
      <div className="h-20 bg-dark-surface-2 rounded" />
    </div>
  );
}
```

### Error Handling
```typescript
if (error) {
  return (
    <div className="card p-6 bg-danger/10 border border-danger">
      <p className="text-danger font-semibold">Error loading data</p>
    </div>
  );
}
```

### Responsive Grid
```typescript
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
  {/* Items */}
</div>
```

## Color Usage

### Status Colors
```typescript
const gainColor = stock.priceChange >= 0 ? 'text-success' : 'text-danger';
```

### Background Colors
```typescript
'bg-dark-bg'        /* Main background */
'bg-dark-surface'   /* Card background */
'bg-dark-surface-2' /* Hover background */
```

## API Integration

### Mock Data Location
`/services/api-config.ts` contains:
- `MOCK_STOCKS` - Stock data
- `MOCK_MARKET_INDICES` - Market indices
- `MOCK_SECTORS` - Sector data
- `MOCK_CALENDAR_EVENTS` - Calendar events

### Replacing with Real API
1. Update `/services/api-config.ts` with API endpoints
2. Create new fetch functions
3. Update hooks to use real API
4. Add API keys to `.env.local`

### Example Real API Integration
```typescript
// services/api-config.ts
export const fetchStocksFromAlphaVantage = async (symbol: string) => {
  const apiKey = process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY;
  const response = await fetch(
    `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${apiKey}`
  );
  return response.json();
};
```

## State Management with Zustand

### Create a Store
```typescript
// stores/stockStore.ts
import create from 'zustand';
import { Stock } from '@/types';

interface StockStore {
  favorites: Stock[];
  addFavorite: (stock: Stock) => void;
  removeFavorite: (symbol: string) => void;
}

export const useStockStore = create<StockStore>((set) => ({
  favorites: [],
  addFavorite: (stock) =>
    set((state) => ({
      favorites: [...state.favorites, stock],
    })),
  removeFavorite: (symbol) =>
    set((state) => ({
      favorites: state.favorites.filter((s) => s.symbol !== symbol),
    })),
}));
```

### Use in Component
```typescript
const { favorites, addFavorite } = useStockStore();
```

## Charts Implementation

### Recharts Example
```typescript
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

const chartData = [
  { date: '2024-01-01', price: 100 },
  { date: '2024-01-02', price: 105 },
];

<LineChart data={chartData} width={400} height={300}>
  <CartesianGrid strokeDasharray="3 3" />
  <XAxis dataKey="date" />
  <YAxis />
  <Tooltip />
  <Line type="monotone" dataKey="price" stroke="#0066ff" />
</LineChart>
```

### Chart.js Example
```typescript
import { Line } from 'react-chartjs-2';

const data = {
  labels: ['Jan', 'Feb', 'Mar'],
  datasets: [
    {
      label: 'Stock Price',
      data: [100, 105, 102],
      borderColor: '#0066ff',
    },
  ],
};

<Line data={data} />;
```

## Responsive Design Tips

### Mobile First
```typescript
// Start with mobile styles, then add larger breakpoints
<div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3" />
```

### Breakpoints
- `sm:` → 640px
- `md:` → 768px
- `lg:` → 1024px
- `xl:` → 1280px
- `2xl:` → 1536px

## Performance Tips

1. **Use React Query** for caching and data management
2. **Lazy load components** with `React.lazy()`
3. **Optimize images** with Next.js Image component
4. **Use memoization** for expensive computations
5. **Keep animations smooth** with GPU acceleration
6. **Code split** pages automatically

## Testing Tips

### TypeScript Strict Mode
- Catches type errors early
- Ensures type safety throughout app

### ESLint Validation
```bash
npm run lint
```

### Manual Testing
- Test on mobile devices
- Test different screen sizes
- Test dark theme toggle
- Test navigation flow

## Deployment

### Vercel (Recommended)
```bash
git push
# Automatically deployed from GitHub
```

### Self-hosted
```bash
npm run build
npm start
```

## Environment Variables

Create `.env.local`:
```env
NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY=your_key
NEXT_PUBLIC_POLYGON_API_KEY=your_key
NEXT_PUBLIC_FINNHUB_API_KEY=your_key
NEXT_PUBLIC_TWELVE_DATA_API_KEY=your_key
```

## Debugging

### React DevTools
- Install React DevTools extension
- Inspect component props and state

### Next.js DevTools
- Built into development server
- View page performance
- Check static generation

### Console Logging
```typescript
console.log('Debug:', data);
```

## Common Issues & Solutions

### Issue: Hydration mismatch
**Solution**: Mark client components with `'use client'` at the top

### Issue: Styling not applied
**Solution**: Ensure Tailwind classes are in `globals.css` or component file

### Issue: Data not updating
**Solution**: Check React Query stale time and cache time settings

### Issue: Animations not smooth
**Solution**: Use Framer Motion's `layout` prop for better performance

## Resources

- [Next.js 14 Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Framer Motion Documentation](https://www.framer.com/motion/)
- [React Query Documentation](https://tanstack.com/query/latest)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)

## Getting Help

1. Check component examples in `/components/`
2. Review utility functions in `/utils/formatting.ts`
3. Look at type definitions in `/types/index.ts`
4. Study existing pages in `/app/`
5. Refer to the README.md for general info

---

Happy coding! 🚀
