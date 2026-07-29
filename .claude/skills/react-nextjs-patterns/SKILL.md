---
name: react-nextjs-patterns
description: Implementation patterns for React 19 and the Next.js App Router (v15/16) — Server vs Client Components, async params/searchParams, Server Actions, streaming with Suspense, data fetching, state management, and the React Compiler's effect on memoization. Use this whenever writing or reviewing React components, Next.js pages/layouts/route handlers, hooks, or client/server data flow — even when the user just says "add a page", "make this interactive", "fetch some data", or "why is this re-rendering", without naming React or Next explicitly.
---

# React & Next.js Patterns

Patterns for building performant, maintainable frontends with **React 19** and the **Next.js App Router (v15/16)**. The examples assume the modern async request APIs and the React Compiler; where behavior is version-specific it's called out inline.

The goal of this skill is not to memorize snippets — it's to make good default decisions. Most React/Next mistakes come from one of two places: putting interactivity or data-fetching on the wrong side of the server/client boundary, or reaching for a tool (memo, context, an effect) before the problem actually calls for it. Lead with the decision, then the code.

## When to invoke

Use this for any of: implementing a React component; adding a Next.js page, layout, or route handler; deciding Server vs Client Component; fetching or mutating data; wiring state; or diagnosing re-renders and performance. It applies even when the request is phrased as a plain task ("add a settings page", "make the search box filter live") rather than naming the framework.

## The two decisions that matter most

### 1. Server Component or Client Component?

In the App Router, components are **Server Components by default**. That's the right default: they render on the server, can `await` data directly, and ship **zero component JavaScript** to the browser. Opt into a Client Component with `'use client'` only when you need something the server can't do: state, effects, event handlers, or browser APIs.

The mental model that prevents most mistakes: **push the `'use client'` boundary as far down the tree as possible.** A `'use client'` directive turns that module *and everything it imports* into client code. So make small interactive leaves (a search box, a toggle, a like button) into Client Components, and keep the page, layout, and data-fetching shell as Server Components. Server Components can render Client Components and pass them data — the reverse is where people get stuck.

```tsx
// app/users/page.tsx — Server Component (no directive). Fetches on the server.
export default async function UsersPage() {
  const users = await getUsers(); // runs on the server; no client JS for this
  return (
    <section>
      <h1>Users</h1>
      <UserSearch />        {/* small interactive leaf, a Client Component */}
      <UserList users={users} /> {/* stays a Server Component */}
    </section>
  );
}
```

```tsx
// components/user-search.tsx — Client Component only because it holds state.
'use client';
import { useState } from 'react';

export function UserSearch({ onSearch }: { onSearch?: (q: string) => void }) {
  const [query, setQuery] = useState('');
  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      onKeyDown={(e) => e.key === 'Enter' && onSearch?.(query)}
      aria-label="Search users"
    />
  );
}
```

**Props cross the boundary only if they're serializable.** A Server Component can pass strings, numbers, plain objects/arrays, and JSX to a Client Component — but *not* arbitrary functions or class instances. The one exception is a function marked `'use server'` (a Server Action), which is passed by reference and invoked on the server. If you need to hand a child a callback that isn't a Server Action, that child (or the callback's owner) has to live on the client.

### 2. Reach for the tool only when the problem appears

React 19 + the React Compiler changes the performance playbook. When the compiler is enabled (`reactCompiler: true` in `next.config`), it **auto-memoizes** components and values, so most manual `memo`/`useMemo`/`useCallback` is redundant — write clear code and let the compiler optimize. See the Performance section for what to do when the compiler is off or profiling still shows a hot path. The same "don't pre-optimize" instinct applies to state: don't add Context, a reducer, or a data-fetching effect until a concrete need forces it.

## App Router patterns

### Async params and searchParams (Next.js 15/16)

`params` and `searchParams` are **Promises** — synchronous access was removed in Next.js 16. Await them. This is the single most common thing to get wrong when porting older examples.

```tsx
// app/users/[id]/page.tsx
import { notFound } from 'next/navigation';

export default async function UserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getUser(id);
  if (!user) notFound(); // renders the nearest not-found.tsx
  return <UserProfile user={user} />;
}
```

Tip: run `npx next typegen` and you can type the props as `PageProps<'/users/[id]'>` instead of hand-writing the Promise shape — the route string is checked against your actual file tree.

### Data fetching: parallelize, and fetch on the server

Fetch where the data is rendered, on the server, and **kick off independent requests together** so they don't waterfall. Sequential `await`s that don't depend on each other are the most common avoidable latency bug.

```tsx
export default async function DashboardPage() {
  // All three start immediately, resolve together — not one-after-another.
  const [users, orders, stats] = await Promise.all([
    getUsers(),
    getOrders(),
    getStats(),
  ]);
  return <Dashboard users={users} orders={orders} stats={stats} />;
}
```

If one request is much slower than the others, don't block the whole page on it — stream it (below).

### Streaming with Suspense

Wrap a slow async section in `<Suspense>` so the fast content paints immediately and the slow part streams in behind a fallback. This turns a single slow query into a progressive render instead of a blank page.

```tsx
import { Suspense } from 'react';

export default function DashboardPage() {
  return (
    <div>
      <h1>Dashboard</h1>
      <Suspense fallback={<StatsSkeleton />}>
        <StatsSection /> {/* fast */}
      </Suspense>
      <Suspense fallback={<ChartSkeleton />}>
        <AnalyticsChart /> {/* slow — streams in when ready */}
      </Suspense>
    </div>
  );
}

async function StatsSection() {
  const stats = await getStats();
  return <Stats data={stats} />;
}
```

### Server Actions for mutations

A Server Action (`'use server'`) is the App Router's answer to "the user submitted something — write it and refresh." It runs on the server, so no API route boilerplate, and you revalidate the affected cache path afterward. On the client, `useActionState` (React 19) wires the action to a form and gives you pending + result state for free — no manual `fetch`, no loading `useState`.

```ts
// app/users/actions.ts
'use server';
import { revalidatePath } from 'next/cache';

export type CreateUserState = { error?: string } | null;

export async function createUser(
  _prev: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  const name = String(formData.get('name') ?? '').trim();
  if (!name) return { error: 'Name is required' };
  await db.users.create({ name });
  revalidatePath('/users'); // refresh the server-rendered list
  return null;
}
```

```tsx
// components/create-user-form.tsx
'use client';
import { useActionState } from 'react';
import { createUser } from '@/app/users/actions';

export function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createUser, null);
  return (
    <form action={formAction}>
      <input name="name" aria-label="Name" />
      <button disabled={pending}>{pending ? 'Creating…' : 'Create'}</button>
      {state?.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
```

## React performance

Performance work has an order. Do the cheap, structural things first; reach for memoization APIs last, and only with evidence.

### First lever: reduce render *scope* by decomposing and lifting state down

The biggest wins come from where state lives, not from memo. State that sits too high re-renders everything below it on every keystroke. Push each piece of state down to the smallest component that needs it — this shrinks what re-renders and is a win **regardless** of whether the compiler is on.

```tsx
// Anti-pattern: filter + selection state at the top re-render the whole list constantly.
// Better: give each concern its own home so a keystroke only re-renders the input's subtree.
function FilterableUserList({ users }: { users: User[] }) {
  const [filter, setFilter] = useState('');
  const filtered = users.filter((u) => u.name.includes(filter));
  return (
    <div>
      <input value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter" />
      <SelectableList users={filtered} />
    </div>
  );
}

function SelectableList({ users }: { users: User[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  return (
    <ul>
      {users.map((u) => (
        <UserItem key={u.id} user={u} selected={u.id === selectedId} onSelect={() => setSelectedId(u.id)} />
      ))}
    </ul>
  );
}
```

### Second lever: let the React Compiler memoize

With `reactCompiler: true`, React 19's compiler inserts memoization for you at build time. In compiler-on projects, adding `useMemo`/`useCallback`/`memo` by hand is usually noise — it clutters the code and rarely changes behavior the compiler didn't already handle. Write the straightforward version first.

### Manual memoization: the targeted fallback

Reach for the manual APIs when the compiler is **not** enabled, when a dependency comes from outside React's view (a library, a ref), or when profiling points at a specific hot path. Used surgically they're still valuable:

```tsx
// A genuinely expensive computation you don't want to repeat every render:
const processed = useMemo(
  () => items.filter(isRelevant).sort(byPriority).map(toViewModel),
  [items],
);

// A stable reference so a memoized child (or an effect dep) doesn't churn:
const handleDelete = useCallback((id: string) => {
  setItems((prev) => prev.filter((it) => it.id !== id));
}, []);

// memo() only earns its keep when the component is expensive AND its props are stable:
const UserItem = memo(function UserItem(props: {
  user: User; selected: boolean; onSelect: () => void;
}) {
  return <li aria-current={props.selected} onClick={props.onSelect}>{props.user.name}</li>;
});
```

If you find yourself wrapping everything in `memo`, that's a smell: either turn the compiler on, or fix the state placement above instead.

## State management: escalate only as far as you need

There's a ladder. Start at the bottom; climb only when the current rung genuinely hurts.

1. **Local `useState`** — the default for anything one component owns.
2. **Lift state up** — when two siblings must agree, move it to their nearest common parent.
3. **`useReducer`** — when updates are a small state machine (several related fields, transitions like loading → success → error). A reducer makes the transitions explicit and testable.
4. **Context + reducer** — when genuinely cross-cutting state (auth, theme) is read by many components far apart. Context isn't a performance tool: every consumer re-renders when the value changes, so keep context values small and stable.
5. **A real data/state library** — for server-cache concerns (caching, revalidation, dedupe), prefer the App Router's server fetching or a library like SWR/React Query over hand-rolled hooks.

### Context + reducer

```tsx
type State = { user: User | null; status: 'idle' | 'loading' | 'error'; error?: string };
type Action =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; user: User }
  | { type: 'FETCH_ERROR'; error: string }
  | { type: 'LOGOUT' };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'FETCH_START':   return { ...state, status: 'loading', error: undefined };
    case 'FETCH_SUCCESS': return { ...state, status: 'idle', user: action.user };
    case 'FETCH_ERROR':   return { ...state, status: 'error', error: action.error };
    case 'LOGOUT':        return { ...state, user: null };
  }
}

const AuthContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { user: null, status: 'idle' });
  // useMemo keeps the value reference stable so consumers don't re-render needlessly
  // (harmless-but-redundant when the React Compiler is on).
  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// The throwing hook is the important part: it turns "used outside the provider"
// from a confusing null-deref into a clear, immediate error.
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
```

### Custom hooks

Extract a hook when the same stateful logic recurs. A couple of small, robust ones:

```tsx
// Debounced value — e.g. to avoid firing a search on every keystroke.
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t); // cancel the pending update if value changes first
  }, [value, delay]);
  return debounced;
}

// Local storage — note the lazy initializer (reads storage once) and the SSR guard.
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    if (typeof window === 'undefined') return initial; // don't touch storage during SSR
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (next: T | ((prev: T) => T)) =>
      setValue((prev) => {
        const resolved = next instanceof Function ? next(prev) : next;
        try { localStorage.setItem(key, JSON.stringify(resolved)); } catch {}
        return resolved;
      }),
    [key],
  );
  return [value, set] as const;
}
```

**A footgun to avoid in data-fetching hooks:** if a hook takes a `fetcher` function and lists it in a `useEffect`/`useCallback` dependency array, an inline `fetcher` (the usual call site) gets a new identity every render and the effect re-fires forever. If you must write one, either require callers to pass a stable/`useCallback`-wrapped `fetcher`, key off a serializable value (a URL string) instead of the function, or — better in the App Router — fetch on the server or use SWR/React Query, which solve caching and dedupe too. Don't ship the naive version.

## Component patterns

### Compound components

When a component has several parts that share implicit state (tabs, an accordion, a menu), a compound API reads better than a pile of boolean props. The parts talk through a private context.

```tsx
const TabsContext = createContext<{ active: string; setActive: (v: string) => void } | null>(null);
const useTabs = () => {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error('Tabs.* must be used inside <Tabs>');
  return ctx;
};

export function Tabs({ children, defaultValue }: { children: ReactNode; defaultValue: string }) {
  const [active, setActive] = useState(defaultValue);
  return <TabsContext.Provider value={{ active, setActive }}><div>{children}</div></TabsContext.Provider>;
}
Tabs.List = ({ children }: { children: ReactNode }) => <div role="tablist">{children}</div>;
Tabs.Tab = ({ value, children }: { value: string; children: ReactNode }) => {
  const { active, setActive } = useTabs();
  return <button role="tab" aria-selected={active === value} onClick={() => setActive(value)}>{children}</button>;
};
Tabs.Panel = ({ value, children }: { value: string; children: ReactNode }) => {
  const { active } = useTabs();
  return active === value ? <div role="tabpanel">{children}</div> : null;
};

// <Tabs defaultValue="a"><Tabs.List><Tabs.Tab value="a">A</Tabs.Tab></Tabs.List><Tabs.Panel value="a">…</Tabs.Panel></Tabs>
```

Note: compound components rely on Context, so the whole set is client-side — put `'use client'` on the module.

### Render props / children-as-function

Still occasionally the right tool for injecting behavior, but in modern React a **custom hook** usually expresses the same reuse more directly, and a Server Component + Suspense handles the loading case without a render-prop wrapper. Prefer those; keep render props for when a parent genuinely needs to control *how* a child renders.

## Checklist

Before calling a component done:

- Is it a Server Component unless it truly needs state/effects/events/browser APIs? Is the `'use client'` boundary as low as it can be?
- Are `params`/`searchParams` awaited (Next 15/16)?
- Are independent fetches parallelized, and slow sections wrapped in `<Suspense>`?
- Are mutations Server Actions with the right `revalidatePath`/`revalidateTag`, rather than ad-hoc routes?
- Is state at the lowest sensible level? Is any `memo`/`useMemo`/`useCallback` actually pulling its weight (or is the compiler already handling it)?
- Do context-consuming hooks throw a clear error when used outside their provider?
- Accessibility: real labels, roles, and keyboard support; proper loading/error/empty states.
