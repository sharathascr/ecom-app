# React.js Assessment Test

## Instructions
- Total Questions: 30
- Duration: 60 Minutes
- Passing Score: 70% (21 out of 30 points)
- Do not view answers until completion.
- Each question is worth 1 point. For open-ended questions, award the point when the response covers the key criteria in the answer key.
- Assume React 18 or later and modern JavaScript unless a question states otherwise.

## Section 1: Multiple Choice Questions (15 Questions)

### Question 1
**Topic:** React Hooks  
**Difficulty:** Easy

Which statement about the Rules of Hooks is correct?

A. Hooks may be called inside loops when the loop count never changes.  
B. Hooks must be called at the top level of a function component or custom Hook.  
C. Hooks may be called conditionally if the condition is stable.  
D. Hooks may be called from regular JavaScript utility functions.

---

### Question 2
**Topic:** State Updates  
**Difficulty:** Easy

When should a functional state updater be preferred?

A. Whenever the next state is calculated from the previous state.  
B. Only when state is an object.  
C. Only when the component uses `useEffect`.  
D. Whenever the state value is a prop.

---

### Question 3
**Topic:** Rendering  
**Difficulty:** Easy

What is the primary purpose of the `key` prop when rendering a list?

A. It makes each child render only once.  
B. It gives React a stable identity to match list items between renders.  
C. It is passed to the child component as a regular prop automatically.  
D. It sorts the list before rendering.

---

### Question 4
**Topic:** Effects  
**Difficulty:** Medium

When does an effect declared with `useEffect(() => { ... }, [])` run in a production build?

A. After every render.  
B. Once after the component mounts.  
C. Before the first render.  
D. Only when the component unmounts.

---

### Question 5
**Topic:** Effects and Cleanup  
**Difficulty:** Medium

What is the usual purpose of returning a function from `useEffect`?

A. To update the component before every render.  
B. To clean up subscriptions, timers, or other resources before the effect is re-run or the component unmounts.  
C. To prevent the effect from running again.  
D. To return a value to the parent component.

---

### Question 6
**Topic:** Props and State  
**Difficulty:** Easy

Which statement best describes props?

A. Props are mutable values owned by the receiving component.  
B. Props are inputs passed to a component; the receiving component should treat them as read-only.  
C. Props persist automatically between browser sessions.  
D. Props can only contain strings and numbers.

---

### Question 7
**Topic:** Context  
**Difficulty:** Medium

What happens when a context provider's `value` changes?

A. Only components that call `useContext` for that context are notified, subject to normal rendering behavior.  
B. Every component in the application always re-renders.  
C. No component re-renders unless the provider is remounted.  
D. React mutates the previous context value in place.

---

### Question 8
**Topic:** Forms  
**Difficulty:** Easy

What makes an input controlled in React?

A. It has a `defaultValue` prop and no event handler.  
B. Its value is driven by React state and updated through an event handler.  
C. It is placed inside a `<form>`.  
D. It uses a `ref` instead of state.

---

### Question 9
**Topic:** Component Identity  
**Difficulty:** Medium

Why can defining a component function inside another component cause problems?

A. React prohibits nested functions in component bodies.  
B. The nested component gets a new identity on each parent render, which can cause its subtree to remount and lose state.  
C. Nested components cannot receive props.  
D. It always creates an infinite render loop.

---

### Question 10
**Topic:** Performance  
**Difficulty:** Medium

What does `React.memo` do by default?

A. Prevents all future renders of a component.  
B. Skips a re-render when its props are shallowly equal to the previous props.  
C. Memoizes every value created inside the component.  
D. Moves rendering to a background thread.

---

### Question 11
**Topic:** Refs  
**Difficulty:** Medium

Which is an appropriate use of `useRef`?

A. Store a DOM node or a mutable value that does not need to trigger a re-render when changed.  
B. Store state that must immediately update the UI when changed.  
C. Replace every use of `useState`.  
D. Pass data from a child to a parent without any communication.

---

### Question 12
**Topic:** State Architecture  
**Difficulty:** Medium

Two sibling components need to share and update the same piece of state. What is the standard React approach?

A. Duplicate independent state in both siblings and synchronize it with effects.  
B. Move the state to their closest common ancestor and pass values and callbacks down.  
C. Store the state in a module-level variable.  
D. Use a DOM query to read the value from one sibling.

---

### Question 13
**Topic:** Lists and Keys  
**Difficulty:** Medium

Why is using an array index as a list key risky when items can be inserted, removed, or reordered?

A. Index keys are not valid JavaScript values.  
B. React may associate existing component state or DOM with the wrong item after the list changes.  
C. Index keys disable event handlers.  
D. React sorts keyed children by key value.

---

### Question 14
**Topic:** Data Fetching  
**Difficulty:** Medium

A component starts a fetch in an effect. Which practice is important when the request may finish after the component unmounts or after a newer request starts?

A. Ignore all errors so the component never displays an error.  
B. Cancel the request where possible or ignore stale results, and represent loading and error states.  
C. Store the response in a global variable.  
D. Add an empty dependency array regardless of which values the request uses.

---

### Question 15
**Topic:** React 18  
**Difficulty:** Medium

What is true about React 18's `createRoot` API?

A. It replaces `ReactDOM.render` for creating a root and enables React 18 root behavior.  
B. It is used to create a portal into another DOM element.  
C. It is required for every individual component.  
D. It disables automatic batching.

---

## Section 2: Code Analysis Questions (5 Questions)

For each question, predict the output or behavior and identify any relevant rendering, error, or performance considerations.

### Question 16
**Topic:** State Updates  
**Difficulty:** Medium

What number is displayed after clicking the button once? Explain why.

```jsx
import { useState } from "react";

function Counter() {
  const [count, setCount] = useState(0);

  function handleClick() {
    setCount(count + 1);
    setCount(count + 1);
  }

  return <button onClick={handleClick}>{count}</button>;
}
```

---

### Question 17
**Topic:** Effect Dependencies  
**Difficulty:** Medium

What does this component display after clicking the button three times? Explain the closure behavior.

```jsx
import { useEffect, useState } from "react";

function ClickLogger() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Count:", count);
  }, []);

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

---

### Question 18
**Topic:** List Rendering  
**Difficulty:** Medium

Assuming the data is `["Ada", "Lin"]`, what does the component render? Identify the issue.

```jsx
function Names({ names }) {
  return (
    <ul>
      {names.map((name) => (
        <li>{name}</li>
      ))}
    </ul>
  );
}
```

---

### Question 19
**Topic:** Component Identity and State  
**Difficulty:** Hard

Describe the behavior when the parent re-renders. What problem can occur with the child input?

```jsx
import { useState } from "react";

function Parent() {
  const [parentCount, setParentCount] = useState(0);

  function ChildInput() {
    const [text, setText] = useState("");
    return <input value={text} onChange={(event) => setText(event.target.value)} />;
  }

  return (
    <>
      <button onClick={() => setParentCount(parentCount + 1)}>
        Parent: {parentCount}
      </button>
      <ChildInput />
    </>
  );
}
```

---

### Question 20
**Topic:** Performance and Effects  
**Difficulty:** Hard

How often does this effect run, and what is the performance problem? Give one suitable improvement.

```jsx
import { useEffect, useState } from "react";

function Search({ query }) {
  const [results, setResults] = useState([]);
  const options = { limit: 10 };

  useEffect(() => {
    fetchResults(query, options).then(setResults);
  }, [query, options]);

  return <ResultsList results={results} />;
}
```

Assume `fetchResults` is an existing function.

---

## Section 3: Debugging Questions (5 Questions)

For each question:
1. Identify the issue.
2. Explain the root cause.
3. Show or describe a fix.

### Question 21
**Topic:** Hooks  
**Difficulty:** Medium

```jsx
import { useState } from "react";

function UserGreeting({ user }) {
  if (!user) {
    return <p>Please sign in.</p>;
  }

  const [message, setMessage] = useState("Welcome");

  return (
    <button onClick={() => setMessage("Hello")}>
      {message}, {user.name}
    </button>
  );
}
```

---

### Question 22
**Topic:** State Updates  
**Difficulty:** Medium

```jsx
import { useState } from "react";

function TodoList() {
  const [todos, setTodos] = useState([]);

  function addTodo(text) {
    todos.push({ id: Date.now(), text });
    setTodos(todos);
  }

  return <TodoEditor onAdd={addTodo} todos={todos} />;
}
```

---

### Question 23
**Topic:** Effects  
**Difficulty:** Medium

```jsx
import { useEffect, useState } from "react";

function User({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((response) => response.json())
      .then(setUser);
  }, []);

  return user ? <h1>{user.name}</h1> : <p>Loading...</p>;
}
```

Assume `userId` may change while this component remains mounted.

---

### Question 24
**Topic:** Controlled Inputs  
**Difficulty:** Easy

```jsx
function EmailForm() {
  let email = "";

  return (
    <input
      value={email}
      onChange={(event) => {
        email = event.target.value;
      }}
    />
  );
}
```

---

### Question 25
**Topic:** Effects and Subscriptions  
**Difficulty:** Hard

```jsx
import { useEffect, useState } from "react";

function WindowWidth() {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    window.addEventListener("resize", () => {
      setWidth(window.innerWidth);
    });
  }, []);

  return <p>{width}</p>;
}
```

Identify the lifecycle/resource issue and provide a fix.

---

## Section 4: Scenario-Based Questions (3 Questions)

### Question 26
**Topic:** State Management and Component Architecture  
**Difficulty:** Medium

An application has a product listing, product detail page, shopping cart indicator in the header, and cart page. The cart must stay in sync across routes and support adding, removing, and changing quantities. Describe how you would structure and manage this state. Explain which state should remain local and how you would avoid prop drilling without introducing unnecessary global state.

---

### Question 27
**Topic:** API Calls  
**Difficulty:** Hard

A search page fetches results whenever the user types. Slow responses sometimes arrive out of order, so an older query can replace the latest results. Describe a robust React approach that handles stale requests, loading, errors, empty results, and excessive requests while keeping effect dependencies correct.

---

### Question 28
**Topic:** Performance Optimization  
**Difficulty:** Hard

A page renders 5,000 products. Typing in a filter field feels slow, and each keystroke appears to re-render every product card. Explain how you would investigate and improve performance. Include at least two concrete approaches and describe when memoization would or would not help.

---

## Section 5: Coding Challenges (2 Questions)

### Question 29
**Topic:** State, Events, and Lists  
**Difficulty:** Medium

Build a React component that manages a small todo list.

**Requirements**
- Provide a controlled text input and an Add button.
- Trim whitespace and do not add an empty item.
- Assign each todo a stable unique ID.
- Render todos with stable keys.
- Allow each todo to be removed.
- Use immutable state updates.

**Sample Input**

Add `"  Review React hooks  "`, then add `"Write tests"`.

**Sample Output**

```text
- Review React hooks [Remove]
- Write tests [Remove]
```

After removing the first todo:

```text
- Write tests [Remove]
```

**Evaluation Criteria**
- 1/4: Controlled input and submit behavior.
- 1/4: Trimming and empty-input handling.
- 1/4: Stable IDs, keys, and immutable add/remove updates.
- 1/4: Clear semantic markup and usable button labels.

---

### Question 30
**Topic:** Data Fetching and UI States  
**Difficulty:** Hard

Build a React component that loads a list of products from `/api/products`.

**Requirements**
- Fetch on mount using an effect.
- Show a loading message while the request is pending.
- Show a useful error message if the request fails or the response is not successful.
- Render product names when data is available and a friendly empty state when the list is empty.
- Avoid setting state from an obsolete request after cleanup.
- Include all required effect dependencies.

**Sample Input**

Successful response body:

```json
[
  { "id": "p1", "name": "Keyboard" },
  { "id": "p2", "name": "Mouse" }
]
```

**Sample Output**

```text
Keyboard
Mouse
```

If the response is `[]`, show:

```text
No products found.
```

**Evaluation Criteria**
- 1/4: Correct fetch and response-status handling.
- 1/4: Loading, error, success, and empty states.
- 1/4: Cleanup or stale-result protection.
- 1/4: Correct rendering with stable keys and readable component structure.

---

# Answer Key

## Question 1
Correct Answer: B

Explanation: Hooks must be called unconditionally at the top level of a function component or custom Hook. This lets React preserve Hook call order between renders. They must not be called from loops, conditions, or ordinary utility functions.

## Question 2
Correct Answer: A

Explanation: A functional updater such as `setCount((previous) => previous + 1)` computes from the latest queued state. It is especially useful when updates may be batched or multiple updates are queued before a render.

## Question 3
Correct Answer: B

Explanation: Keys give React stable identity for sibling elements in a collection. React uses them to match items across updates, preserving the correct DOM and component state. Keys should generally come from stable data IDs.

## Question 4
Correct Answer: B

Explanation: With an empty dependency array, the effect runs after the component is mounted. In development Strict Mode, React may perform an extra setup-and-cleanup cycle to help reveal unsafe effects; that development check does not mean production effects run only conditionally.

## Question 5
Correct Answer: B

Explanation: Cleanup releases resources created by an effect, such as event listeners, timers, or subscriptions. React runs cleanup before re-running the effect with changed dependencies and when the component unmounts.

## Question 6
Correct Answer: B

Explanation: Props are inputs supplied by a parent. Components should not mutate props; they can render from them and communicate changes through callbacks or other explicit interfaces. Props may contain many JavaScript values, including objects and functions.

## Question 7
Correct Answer: A

Explanation: Consumers of a context are notified when the provider value changes. Context does not automatically make every component in the application re-render, though normal parent rendering and component structure can still affect rendering.

## Question 8
Correct Answer: B

Explanation: A controlled input gets its current `value` from React state, and an event handler updates that state in response to user input. This makes React state the source of truth for the input value.

## Question 9
Correct Answer: B

Explanation: A nested component function is recreated when its parent renders. React can treat it as a different component type, unmount the previous subtree, and mount a new one. Defining components at module scope avoids that identity change.

## Question 10
Correct Answer: B

Explanation: `React.memo` applies a shallow comparison of props by default. It can skip a render when props are unchanged by that comparison, but it does not prevent renders caused by the component's own state or consumed context, nor does it guarantee a performance improvement.

## Question 11
Correct Answer: A

Explanation: A ref can hold a DOM node or mutable data that should persist between renders without causing a render when changed. Values that affect rendered output should usually be state.

## Question 12
Correct Answer: B

Explanation: Lifting shared state to the closest common ancestor gives both siblings one source of truth. The parent passes the current value and callbacks to the children. Context or a state library may be appropriate as the application grows, but they are not necessary for every shared value.

## Question 13
Correct Answer: B

Explanation: If positions change, index keys can cause React to reuse a component instance for a different data item. That can display stale input values or attach local state to the wrong item. Stable IDs are safer for dynamic lists.

## Question 14
Correct Answer: B

Explanation: A component should prevent stale requests from overwriting newer results or setting state after it no longer needs them. Use cancellation such as `AbortController` where supported, or cleanup logic to ignore obsolete responses. The UI should also represent pending and failure states.

## Question 15
Correct Answer: A

Explanation: React 18 applications should create the root with `createRoot` from `react-dom/client`. It enables the React 18 root API and its associated behavior, including automatic batching. Portals use a different API.

## Question 16
Correct Answer: 1

Explanation: Both calls use the `count` value captured by the current render, which is `0`. Each queues the same replacement value, `1`, rather than incrementing the queued result. To increment twice, use functional updates:

```jsx
setCount((value) => value + 1);
setCount((value) => value + 1);
```

## Question 17
Correct Answer: The button displays `3`; the effect logs `Count: 0` on mount and does not log the later values.

Explanation: The effect has an empty dependency array, so it only runs on mount in production. Its callback closes over the initial `count` value. To log after each change, use `[count]` as the dependency array. Development Strict Mode may run an additional setup cycle.

## Question 18
Correct Answer: It renders two list items, `Ada` and `Lin`; React also reports a missing-key warning in development.

Explanation: Each element returned from `map` should have a stable `key`, for example `<li key={person.id}>`. A name can be used if it is guaranteed unique and stable; a data ID is generally preferable.

## Question 19
Correct Answer: Clicking the parent button re-renders the parent, and the nested `ChildInput` component type is recreated. React may unmount and remount it, resetting its local `text` state and potentially losing what the user typed.

Explanation: Define `ChildInput` outside `Parent` so the component identity stays stable:

```jsx
function ChildInput() {
  const [text, setText] = useState("");
  return <input value={text} onChange={(event) => setText(event.target.value)} />;
}
```

Then render `<ChildInput />` from `Parent`.

## Question 20
Correct Answer: The effect runs after every render because a new `options` object is created on each render, so its identity changes each time. It can repeatedly fetch even when `query` is unchanged.

Explanation: Move the options object into the effect if it is only needed there:

```jsx
useEffect(() => {
  fetchResults(query, { limit: 10 }).then(setResults);
}, [query]);
```

Alternatively, memoize `options` with `useMemo` if it is needed elsewhere and stable identity matters. The fetch should also handle failures and obsolete requests in a real implementation.

## Question 21
Correct Answer: The `useState` call is conditional because the component returns before reaching it when `user` is falsy.

Explanation: The number and order of Hook calls must remain the same on every render. Move the Hook above the conditional return:

```jsx
function UserGreeting({ user }) {
  const [message, setMessage] = useState("Welcome");

  if (!user) {
    return <p>Please sign in.</p>;
  }

  return (
    <button onClick={() => setMessage("Hello")}>
      {message}, {user.name}
    </button>
  );
}
```

## Question 22
Correct Answer: The code mutates the existing `todos` array and passes the same array reference back to state. React may skip the update because the new state is `Object.is`-equal to the old state.

Explanation: Create a new array instead of mutating the old one:

```jsx
function addTodo(text) {
  setTodos((currentTodos) => [
    ...currentTodos,
    { id: crypto.randomUUID(), text },
  ]);
}
```

The functional updater also bases the update on the latest state. In environments without `crypto.randomUUID()`, use an appropriate stable ID generator.

## Question 23
Correct Answer: The effect never re-runs when `userId` changes, so it can continue displaying data for the previous user.

Explanation: Include `userId` in the dependency array and prevent stale responses from replacing the latest user. One approach is to use an abort signal:

```jsx
useEffect(() => {
  const controller = new AbortController();

  async function loadUser() {
    const response = await fetch(`/api/users/${userId}`, {
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("Unable to load user");
    setUser(await response.json());
  }

  loadUser().catch((error) => {
    if (error.name !== "AbortError") {
      // Set an error state here.
    }
  });

  return () => controller.abort();
}, [userId]);
```

A production component should expose an error state and decide how to handle loading state while `userId` changes.

## Question 24
Correct Answer: `email` is a local variable, not React state. Updating it does not trigger a render, and each render resets it to an empty string, so the input remains effectively read-only.

Explanation: Store the value in state and update it from the event:

```jsx
import { useState } from "react";

function EmailForm() {
  const [email, setEmail] = useState("");

  return (
    <input
      value={email}
      onChange={(event) => setEmail(event.target.value)}
    />
  );
}
```

## Question 25
Correct Answer: The resize event listener is never removed. It remains registered after unmount, causing a resource leak and potentially calling state updates after the component is gone.

Explanation: Keep a stable handler and remove it in the effect cleanup:

```jsx
useEffect(() => {
  function updateWidth() {
    setWidth(window.innerWidth);
  }

  window.addEventListener("resize", updateWidth);
  return () => window.removeEventListener("resize", updateWidth);
}, []);
```

For server-rendered applications, reading `window` during initial render also needs guarding because `window` does not exist on the server. Initialize safely and read it in an effect or behind a `typeof window !== "undefined"` check.

## Question 26
Correct Answer: A strong response uses a single cart source of truth shared by the product listing, header, and cart page.

Explanation: Keep transient UI state (such as whether a product detail accordion is open) local to the component. Put cart data in an appropriate shared owner: lift it to a common application-level provider, use a reducer with context for a modest app, or use an existing state library if the app already has one. Model cart items by product ID and quantity. Expose actions such as add, remove, and set quantity; derive the header count and totals from the cart rather than maintaining duplicate values. Pass only needed state and actions to descendants, using context or the app's established state layer to avoid excessive prop drilling. Persisting the cart is a separate requirement and could use storage or a backend.

Award the point when the response identifies shared cart ownership, distinguishes local from shared state, and describes avoiding duplicated derived state.

## Question 27
Correct Answer: A strong response debounces input if appropriate, performs the request in an effect depending on the debounced query, and cancels or ignores stale requests.

Explanation: The effect should clean up its prior request when the query changes or the component unmounts, commonly with `AbortController`. Check `response.ok`, parse the response, and update loading, data, and error state. Clear or deliberately retain prior results while loading, and render empty results distinctly from an error. Include every reactive value used by the effect in its dependency list. A data-fetching library may provide caching, deduplication, and race handling if already used by the application. Debouncing reduces unnecessary requests but does not replace stale-response protection.

Award the point when the response covers stale results, the full request lifecycle, dependency correctness, and a suitable way to limit requests.

## Question 28
Correct Answer: A strong response measures first, reduces unnecessary work, and chooses techniques based on profiling evidence.

Explanation: Use React DevTools Profiler and browser performance tools to identify whether the bottleneck is filtering, rendering, or layout. Concrete improvements can include:

- Keep the filter input state near the filtering logic rather than high in an unnecessarily broad tree.
- Memoize expensive derived filtering only when profiling shows recalculation is costly and dependencies are stable.
- Use `React.memo` for cards when their props remain stable and they are expensive to render; stabilize callbacks or object props only when needed.
- Virtualize the list so only visible rows are rendered.
- Use `useDeferredValue` or a transition when keeping input responsive during expensive rendering is useful.

Memoization has comparison and maintenance costs and cannot help if props always change identity or if the work is inexpensive. It should be guided by measurement.

Award the point when the response proposes profiling and at least two relevant improvements, including an accurate caveat about memoization.

## Question 29
Correct Answer: A correct implementation uses controlled state, trims and validates input, creates unique IDs, and updates arrays immutably.

Example:

```jsx
import { useState } from "react";

function TodoList() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedText = text.trim();
    if (!trimmedText) return;

    setTodos((currentTodos) => [
      ...currentTodos,
      { id: crypto.randomUUID(), text: trimmedText },
    ]);
    setText("");
  }

  function removeTodo(id) {
    setTodos((currentTodos) =>
      currentTodos.filter((todo) => todo.id !== id)
    );
  }

  return (
    <section>
      <form onSubmit={handleSubmit}>
        <label>
          New todo
          <input value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button type="submit">Add</button>
      </form>

      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            {todo.text}{" "}
            <button type="button" onClick={() => removeTodo(todo.id)}>
              Remove {todo.text}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
```

Evaluation: Award the point when the implementation meets the stated requirements. The four criteria in the question can be used as quarter-point guidance.

## Question 30
Correct Answer: A correct implementation represents loading, error, and data states, checks HTTP status, cleans up obsolete requests, and renders an empty state.

Example:

```jsx
import { useEffect, useState } from "react";

function Products() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function loadProducts() {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }

        const data = await response.json();
        setProducts(data);
        setStatus("success");
      } catch (requestError) {
        if (requestError.name === "AbortError") return;
        setError(requestError.message || "Unable to load products.");
        setStatus("error");
      }
    }

    loadProducts();
    return () => controller.abort();
  }, []);

  if (status === "loading") return <p>Loading products...</p>;
  if (status === "error") return <p role="alert">{error}</p>;
  if (products.length === 0) return <p>No products found.</p>;

  return (
    <ul>
      {products.map((product) => (
        <li key={product.id}>{product.name}</li>
      ))}
    </ul>
  );
}
```

Evaluation: Award the point when the implementation meets the criteria. In real projects, validate the response shape if it is not guaranteed by the API contract.

---

# Score Evaluation

| Score | Level |
|---------|---------|
| 0-40% | Beginner |
| 41-70% | Intermediate |
| 71-85% | Advanced |
| 86-100% | Senior |

With 30 equally weighted questions, 21 correct answers meet the 70% passing threshold. The listed level bands follow whole-number percentage scores; 70% is Intermediate and is a passing score.

---

# Skill Gap Analysis

- **0-40% — Beginner:** Focus on JSX, component composition, props, state, event handling, list rendering, and the Rules of Hooks. Build small components and practice explaining each render.
- **41-70% — Intermediate:** Review effect dependencies and cleanup, controlled forms, immutable updates, stable keys, shared-state design, and asynchronous request handling. Practice debugging stale closures and race conditions.
- **71-85% — Advanced:** Strengthen performance profiling, component identity, memoization trade-offs, request cancellation, state architecture, and accessible UI states. Validate improvements with measurements rather than assumptions.
- **86-100% — Senior:** Continue with architecture trade-offs, maintainability, testing strategy, accessibility, server rendering considerations, data-fetching patterns, and mentoring-level explanations. A high score is a strong signal, not a substitute for practical project experience.
