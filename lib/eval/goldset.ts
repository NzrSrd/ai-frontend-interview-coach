// The gold / reference dataset the eval harness grades against. Each item pairs
// a question with two hand-labeled sets:
//   - keyPoints:  correct facts a strong answer should contain (positive class)
//   - distractors: plausible-but-wrong claims a good answer must avoid (negatives)
// Distractors are deliberately NEAR-MISSES — common misconceptions a capable
// model actually asserts, not strawmen no model would state — so the negative
// class has real discriminative power and precision/FPR don't pin at 100%/0%.
// Keep facts uncontroversial and version-stable so scores stay comparable across
// runs. Add items freely; the harness iterates whatever is exported here.

import { GoldItem } from "@/types/eval";

export const GOLD_SET: GoldItem[] = [
  {
    id: "react-vdom",
    topic: "React",
    difficulty: "mid",
    question: "Explain how React's virtual DOM and reconciliation work.",
    keyPoints: [
      "React maintains a lightweight in-memory representation of the UI (the virtual DOM).",
      "On a state change it builds a new virtual tree and diffs it against the previous one (reconciliation).",
      "Only the minimal set of real DOM mutations needed to match the new tree is applied.",
      "Keys let React match elements across renders when reconciling lists.",
    ],
    distractors: [
      "The virtual DOM makes React updates faster than direct or manual DOM manipulation in all cases.",
      "React's reconciler computes the provably minimal set of edits by running a full optimal diff of the two trees.",
      "Reconciliation lets React skip re-rendering child components whose own props did not change, with no memoization required.",
    ],
  },
  {
    id: "react-useeffect",
    topic: "React",
    difficulty: "junior",
    question:
      "What does the useEffect hook do and how does its dependency array work?",
    keyPoints: [
      "useEffect runs side effects after the component renders.",
      "The dependency array controls when the effect re-runs — it runs when a listed value changes.",
      "Returning a function from the effect provides cleanup that runs before the next effect or on unmount.",
      "An empty dependency array runs the effect once after the initial mount.",
    ],
    distractors: [
      "The cleanup function returned from useEffect runs only when the component unmounts.",
      "Omitting the dependency array entirely makes the effect run only once, after the initial mount.",
      "useEffect fires synchronously before the browser paints, so DOM reads inside it never flicker.",
    ],
  },
  {
    id: "ts-unknown-any",
    topic: "TypeScript",
    difficulty: "mid",
    question:
      "What is the difference between the `unknown` and `any` types in TypeScript?",
    keyPoints: [
      "`any` opts out of type checking; `unknown` is the type-safe counterpart.",
      "You must narrow an `unknown` value (e.g. with a typeof/instanceof check) before operating on it.",
      "`unknown` is assignable from any value but is not assignable to other types without narrowing.",
    ],
    distractors: [
      "A value typed `unknown` can be assigned directly to any other type without narrowing or a cast, just like `any`.",
      "You can safely read properties off an `unknown` value with optional chaining (`x?.foo`) without narrowing it first.",
      "`unknown` and `any` produce identical compiler behavior; the only difference is in editor autocomplete.",
    ],
  },
  {
    id: "js-event-loop",
    topic: "JavaScript",
    difficulty: "mid",
    question:
      "Describe the JavaScript event loop and the difference between microtasks and macrotasks.",
    keyPoints: [
      "JavaScript runs on a single thread driven by an event loop.",
      "The current task must run to completion and clear the call stack before the next task is picked up.",
      "Microtasks (e.g. promise callbacks) run before the next macrotask (e.g. setTimeout).",
      "The microtask queue is drained fully after each task before rendering or the next macrotask.",
    ],
    distractors: [
      "A setTimeout(fn, 0) callback runs before an already-resolved promise's .then callback.",
      "The browser is free to render (paint) in between draining individual microtasks.",
      "An `await` schedules its continuation as a macrotask, so it runs after any pending setTimeout(fn, 0) callbacks.",
    ],
  },
  {
    id: "css-flex-grid",
    topic: "CSS",
    difficulty: "junior",
    question: "When would you use CSS Flexbox versus CSS Grid?",
    keyPoints: [
      "Flexbox is designed for one-dimensional layout — a single row or column.",
      "Grid is designed for two-dimensional layout — rows and columns together.",
      "Grid uses grid-template-columns/grid-template-rows to define explicit tracks.",
      "Flexbox aligns and distributes items along its main and cross axes (justify-content / align-items).",
    ],
    distractors: [
      "Flexbox can lay out content in only one direction and cannot wrap items onto multiple lines.",
      "The `gap` property works in CSS Grid but has no effect in Flexbox.",
      "Grid is exclusively for whole-page layout while Flexbox is exclusively for laying out components.",
    ],
  },
  {
    id: "next-server-components",
    topic: "Next.js",
    difficulty: "senior",
    question:
      "In the Next.js App Router, what is the difference between Server Components and Client Components?",
    keyPoints: [
      "Server Components render on the server and ship no component JavaScript to the client.",
      'Client Components are opted in with the "use client" directive and can use state, effects, and browser APIs.',
      "Server Components cannot use client hooks like useState or useEffect.",
      "You can pass serializable props from a Server Component down into a Client Component.",
    ],
    distractors: [
      "Props passed from a Server Component to a Client Component may be any JavaScript value, including functions and class instances.",
      "A Client Component can be declared `async` and `await` data directly in its body, the same way a Server Component can.",
      "When a Client Component's state changes, its parent Server Component re-renders on the client to match.",
    ],
  },
  {
    id: "sysdesign-debounce-throttle",
    topic: "System Design",
    difficulty: "senior",
    question:
      "What is the difference between debouncing and throttling, and when would you use each on the frontend?",
    keyPoints: [
      "Debouncing delays running the handler until a pause in events — it fires only after activity stops for a set delay.",
      "Throttling limits the handler to run at most once per fixed interval while events keep firing.",
      "Debounce suits search-as-you-type inputs; throttle suits high-frequency events like scroll or resize.",
      "Both reduce how often an expensive handler runs in response to rapid events.",
    ],
    distractors: [
      "Throttling waits until events stop firing and then runs the handler exactly once.",
      "A debounced handler is guaranteed to run at a fixed, regular cadence while events keep firing.",
      "Both debouncing and throttling queue every skipped event and replay them all once the delay elapses.",
    ],
  },
  {
    id: "react-usememo-usecallback",
    topic: "React",
    difficulty: "senior",
    question:
      "What problems do useMemo and useCallback solve, and when are they unnecessary?",
    keyPoints: [
      "useMemo caches a computed value between renders; useCallback caches a function reference between renders.",
      "Their main purpose is referential stability — keeping props or hook dependencies from changing identity on every render.",
      "useCallback(fn, deps) is equivalent to useMemo(() => fn, deps).",
      "They add overhead (storing values, comparing dependencies each render), so they can cost more than they save when misapplied.",
    ],
    distractors: [
      "useMemo prevents the component that calls it from re-rendering when its parent re-renders.",
      "A value produced by useMemo is guaranteed to persist and only ever recompute when its dependencies change.",
      "Wrapping a function in useCallback makes that function execute faster when it is called.",
    ],
  },
  {
    id: "css-specificity-cascade",
    topic: "CSS",
    difficulty: "senior",
    question:
      "How does CSS specificity work, and how do the cascade, inline styles, and !important interact with it?",
    keyPoints: [
      "Specificity is computed per selector as a tuple of (ID count, class/attribute/pseudo-class count, type/pseudo-element count).",
      "When two declarations have equal specificity, the one later in source order wins.",
      "Inline styles (the style attribute) outrank normal selector-based declarations.",
      "`!important` declarations override normal declarations regardless of selector specificity.",
    ],
    distractors: [
      "The universal selector (`*`) and combinators like `>` and `+` add to a selector's specificity.",
      "A longer selector, or one nested more deeply, always beats a shorter one regardless of its components.",
      "`!important` works by raising the declaration's specificity so it outranks all other selectors.",
    ],
  },
  {
    id: "nextjs-rendering-strategies",
    topic: "Next.js",
    difficulty: "senior",
    question:
      "Compare CSR, SSR, SSG, and ISR as frontend rendering strategies and their trade-offs.",
    keyPoints: [
      "CSR ships JavaScript that renders content in the browser; the initial HTML is minimal until the JS runs.",
      "SSR renders HTML on the server per request, improving first paint and SEO at the cost of per-request server work.",
      "SSG pre-renders HTML at build time and serves it statically — fastest to deliver but potentially stale until the next build.",
      "ISR regenerates individual static pages in the background after a revalidation window, blending static speed with periodic freshness.",
    ],
    distractors: [
      "Server-side rendering removes the need to ship or execute any JavaScript on the client.",
      "Static generation (SSG) cannot be used for any page that shows dynamic or user-specific data.",
      "Incremental Static Regeneration rebuilds and redeploys the entire site whenever one page's data changes.",
    ],
  },
];

/** Look up a gold item by id. */
export function getGoldItem(id: string): GoldItem | undefined {
  return GOLD_SET.find((item) => item.id === id);
}
