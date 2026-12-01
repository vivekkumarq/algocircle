/**
 * The one-screen summary at the top of each topic: a picture to hold the idea
 * in, when it is the right tool, when it is not, and the one thing to keep.
 * Text accepts the same inline markup as lessons: `code` and **bold**.
 * `glance.spec.ts` fails the build if a topic is missing one.
 */
export interface Glance {
  analogy: string;
  useWhen: string[];
  avoidWhen: string[];
  insight: string;
}

export const GLANCE: Record<string, Glance> = {
  'why-dsa': {
    analogy:
      'Finding a word in a dictionary. You open near the middle and halve the pages each time, and nobody reads it from page one. That habit is an algorithm, and the alphabetical order is the data structure that makes it possible.',
    useWhen: [
      'Your program is correct but gets slow as the input grows',
      'You need to explain **why** one approach beats another, not just that it does',
      'You are preparing for interviews, which test exactly this reasoning',
    ],
    avoidWhen: [
      'The input is tiny and fixed, where the simplest code wins',
      'A library already does it well: know the cost and use the library',
    ],
    insight:
      'How the cost **grows** with input size matters far more than how fast your machine is. A better algorithm beats better hardware once the input is big enough.',
  },
  foundations: {
    analogy:
      'Memory is a long street of numbered houses. A variable is a house number written on a note. Copying a value builds a new house, while copying a reference just copies the note.',
    useWhen: [
      'A change to one variable mysteriously shows up in another (aliasing)',
      'Recursion overflows the stack or behaves unexpectedly',
      'String building in a loop is slow',
    ],
    avoidWhen: ['Do not optimise memory layout before the algorithm itself is right'],
    insight:
      'Know what lives on the **stack** (calls, locals) and what lives on the **heap** (objects). Most "weird" bugs are value-versus-reference confusion.',
  },
  complexity: {
    analogy:
      'Planning a road trip by distance, not by the car. Whatever car you drive, 1,000 km takes ten times longer than 100 km. Big-O is the distance.',
    useWhen: [
      'Choosing between two approaches before writing either',
      'Reading the constraints: `n ≤ 10^5` rules out `O(n²)`',
      'Explaining your solution in an interview',
    ],
    avoidWhen: [
      'Comparing two `O(n)` solutions, where constants and cache behaviour decide',
      'Tiny inputs, where an `O(n²)` loop can beat a clever `O(n log n)` one',
    ],
    insight:
      'Count how the work grows with `n`: drop constants and keep the dominant term. Roughly 10⁸ simple operations take about a second.',
  },
  mathematics: {
    analogy:
      'A clock face. On a 12-hour clock, 10 + 5 is 3, not 15. Modular arithmetic is clock arithmetic, and it keeps huge numbers small enough to store.',
    useWhen: [
      'Answers are asked "modulo 10⁹+7"',
      'Primes, divisors, GCD or LCM appear in the problem',
      'Counting arrangements (combinations, permutations)',
    ],
    avoidWhen: [
      'Floating point for exact counting: use integers and mod instead',
      'Trial division over huge ranges, where a sieve is far faster',
    ],
    insight:
      'Take the modulus **at every step**, not at the end, or the intermediate values overflow long before you get there.',
  },
  arrays: {
    analogy:
      'A row of numbered lockers. Locker 37 is found instantly by its number, but squeezing a new locker into the middle means shifting every locker after it.',
    useWhen: [
      'You need fast access by position: `a[i]` is `O(1)`',
      'Data is read far more than it is inserted or deleted',
      'Range questions: prefix sums answer any subarray sum in `O(1)`',
    ],
    avoidWhen: [
      'Frequent inserts or deletes in the middle, which are `O(n)` each',
      'Lookups by value rather than by index (use a hash map)',
    ],
    insight:
      'Before nesting a second loop, ask whether a **prefix sum** or a **running best** answers the question in one pass.',
  },
  strings: {
    analogy:
      'A necklace of letter beads. You can count the beads of each colour, compare two necklaces bead by bead, or check whether it reads the same from both ends.',
    useWhen: [
      'Anagrams and frequency questions: count characters',
      'Palindromes: expand around each centre',
      'Pattern search in long text: KMP, Z or rolling hash',
    ],
    avoidWhen: [
      'Building a string with `+=` in a loop (quadratic), when a builder or a list join is linear',
      'Comparing substrings character by character when hashing would do',
    ],
    insight:
      'A string is an array of characters with rules. Most string problems are **counting** problems or **two-pointer** problems in disguise.',
  },
  hashing: {
    analogy:
      'A coat check. You hand over your coat and get ticket 42; later ticket 42 takes you straight to the right hook, with no searching.',
    useWhen: [
      'Have I seen this before? Duplicates and membership',
      'Counting frequencies',
      'Pairing up: two-sum and complement lookups',
    ],
    avoidWhen: [
      'You need the keys in sorted order (use a tree map or sort)',
      'Range queries such as "all keys between 10 and 20"',
    ],
    insight:
      'Spend a little memory to save a lot of time: one extra map often turns an `O(n²)` pair search into `O(n)`.',
  },
  'two-pointers': {
    analogy:
      'Two people walking toward each other along a sorted bookshelf. If the pair of books is too heavy, the right one steps left; if too light, the left one steps right.',
    useWhen: [
      'The input is **sorted** and you need a pair or triple meeting a target',
      'Removing duplicates or partitioning in place',
      'Comparing from both ends: palindromes, container with most water',
    ],
    avoidWhen: [
      'Unsorted data where order matters, and sorting would lose the original indices',
      'Pairs that are not monotonic, so moving a pointer does not reliably help',
    ],
    insight:
      'Each step must **rule out** a whole set of candidates. If you cannot say what moving a pointer eliminates, the pattern does not apply.',
  },
  'sliding-window': {
    analogy:
      'A train window as the train rolls along a fence. One new plank comes into view on the right as one disappears on the left, so you never re-read the whole fence.',
    useWhen: [
      'Longest or shortest **contiguous** subarray or substring',
      '"At most K distinct", "sum at least S", fixed window of size K',
      'Anything where adding and removing one element updates the answer cheaply',
    ],
    avoidWhen: [
      'Subsequences (not contiguous), which usually need DP instead',
      'Negative numbers with a sum target: the window stops being monotonic (use prefix sums)',
    ],
    insight:
      'Grow on the right, shrink on the left while the window is invalid. Every element enters and leaves once, so the cost is `O(n)`.',
  },
  'binary-search': {
    analogy:
      'Guessing a number between 1 and 100 when you are told "higher" or "lower". Seven guesses are always enough, because each one halves what is left.',
    useWhen: [
      'Sorted data and you need a position or boundary',
      'The answer is a number and "can I do it with X?" is yes-then-no (search on the answer)',
      'Finding the first or last position where a condition flips',
    ],
    avoidWhen: [
      'Unsorted data that you search only once (a linear scan is cheaper than sorting)',
      'Conditions that are not monotonic',
    ],
    insight:
      'Think of it as finding the **boundary** where a yes/no condition flips, not as finding a value. Get the loop invariant right and off-by-one errors disappear.',
  },
  sorting: {
    analogy:
      'Sorting a hand of cards. Picking the smallest each time is selection sort; slotting each new card into place is insertion sort; splitting the deck between two friends and merging is merge sort.',
    useWhen: [
      'Order unlocks the real algorithm: binary search, two pointers, greedy sweeps',
      'Grouping equal items or finding duplicates',
      'Merging intervals or scheduling',
    ],
    avoidWhen: [
      'You only need the top K or the median: a heap or quickselect does less work',
      'Data that changes constantly (re-sorting each time is expensive)',
    ],
    insight:
      'Comparison sorts cannot beat `O(n log n)`. When keys are small integers, counting or radix sort skips comparisons entirely.',
  },
  recursion: {
    analogy:
      'Russian nesting dolls. To open the set, open the outer doll and hand the inner one to yourself again, until a doll does not open. That last doll is the base case.',
    useWhen: [
      'The problem is defined in terms of smaller copies of itself: trees, divide and conquer',
      'Exploring choices: subsets, permutations, N-Queens (backtracking)',
      'Nested structures such as folders, JSON or expressions',
    ],
    avoidWhen: [
      'Very deep chains (stack overflow), where a loop is safer',
      'The same subproblem is solved many times: add memoisation (that is DP)',
    ],
    insight:
      'Trust the recursive call. Define what the function returns, handle the base case, and build the answer from the smaller result.',
  },
  'linked-lists': {
    analogy:
      'A treasure hunt. Each clue tells you only where the next clue is. Adding a clue in the middle is easy, but reaching clue 50 means following all 49 before it.',
    useWhen: [
      'Frequent inserts and deletes at known positions, which are `O(1)` with the node in hand',
      'Building LRU caches and queues',
      'Reversing, merging or reordering by rewiring rather than copying',
    ],
    avoidWhen: [
      'Random access by index (`O(n)`, where an array is `O(1)`)',
      'Cache-sensitive hot loops, since nodes are scattered in memory',
    ],
    insight:
      'Draw the boxes and arrows. A **dummy head** removes most edge cases, and **fast and slow pointers** find middles and cycles.',
  },
  'stacks-queues': {
    analogy:
      'A stack is a pile of plates: the last one on is the first one off. A queue is the line at a ticket counter: the first to arrive is served first.',
    useWhen: [
      'Matching and nesting: brackets, undo, expression evaluation (stack)',
      '"Next greater element" style questions (monotonic stack)',
      'Processing in arrival order or level by level (queue, BFS)',
    ],
    avoidWhen: [
      'You need the minimum or maximum of everything (use a heap, unless it is a sliding window)',
      'Searching for an item in the middle',
    ],
    insight:
      'A **monotonic stack** keeps only the candidates that can still be an answer, which turns many `O(n²)` scans into `O(n)`.',
  },
  trees: {
    analogy:
      'A company org chart. Everyone has one manager and any number of reports, and a question about a whole department is answered by asking each team under it.',
    useWhen: [
      'Hierarchies: file systems, the DOM, org charts',
      'Sorted data with fast insert and search (a balanced BST)',
      'Any question answered by combining left and right subtree answers',
    ],
    avoidWhen: [
      'Plain lookups by key with no ordering (a hash map is simpler)',
      'An unbalanced BST on sorted input, which degrades to a linked list',
    ],
    insight:
      'Most tree problems are "what does each node need from its children?" Write that recursive function and the traversal follows.',
  },
  heaps: {
    analogy:
      'A hospital emergency room. Patients are not seen in arrival order: the most urgent is always next, and new arrivals slot in by urgency.',
    useWhen: [
      'Top K, Kth largest or a running median',
      'Always processing the cheapest next item: Dijkstra, merging K sorted lists',
      'Scheduling by priority',
    ],
    avoidWhen: [
      'You need fully sorted output (just sort)',
      'Searching for an arbitrary element (`O(n)` in a heap)',
    ],
    insight:
      'For the top K largest, keep a **min-heap of size K**: the smallest of the best K sits on top, ready to be replaced.',
  },
  graphs: {
    analogy:
      'A city map. Places are nodes and roads are edges. BFS spreads out like ripples to find the fewest stops, and Dijkstra follows the cheapest roads first.',
    useWhen: [
      'Connections: networks, friendships, dependencies, grids',
      'Shortest paths (BFS when unweighted, Dijkstra when weighted)',
      'Ordering with prerequisites (topological sort), or finding groups (union-find)',
    ],
    avoidWhen: [
      'The structure is really a tree or a list: use the simpler tool',
      'Dijkstra with negative edge weights (use Bellman-Ford)',
    ],
    insight:
      'First name the nodes and edges, then pick the traversal. Always keep a **visited** set, or cycles loop forever.',
  },
  greedy: {
    analogy:
      'Giving change with the largest coin first. With everyday coins, taking the biggest coin that fits each time gives the fewest coins. With odd coin systems it fails.',
    useWhen: [
      'A local best choice can be proven never to hurt: intervals, scheduling, Huffman',
      'Sorting by one key makes the choice obvious',
      'You can argue it with an exchange proof',
    ],
    avoidWhen: [
      'Choices interact later (0/1 knapsack, arbitrary coin systems), where DP is needed',
      'You cannot explain why the greedy choice is safe',
    ],
    insight:
      'Greedy is a claim that needs a proof. Try to break it with a small counter-example **before** you code it.',
  },
  'dynamic-programming': {
    analogy:
      'Climbing stairs and writing on each step how many ways there are to reach it. Each new step just adds the two numbers below it, so nothing is counted twice.',
    useWhen: [
      'Counting ways, or the min/max cost over many choices',
      'Recursion with overlapping subproblems (the same call repeats)',
      'Sequences and grids: LIS, LCS, edit distance, knapsack',
    ],
    avoidWhen: [
      'A greedy choice is provably correct (it is simpler and faster)',
      'The state space is too large to store',
    ],
    insight:
      'Define the **state** in one sentence ("dp[i] = best answer using the first i items"), then the transition, the base case and the order to fill it.',
  },
  advanced: {
    analogy:
      'A tournament bracket. Each match stores the winner of its two halves, so after one result changes you replay only the matches above it, not the whole tournament.',
    useWhen: [
      'Many range queries **and** updates (segment tree, Fenwick tree)',
      'Prefix-based word lookups and autocomplete (trie)',
      'Dynamic connectivity (union-find with path compression)',
    ],
    avoidWhen: [
      'Static data with only queries: a prefix sum is simpler',
      'Small inputs where a direct loop is fast enough',
    ],
    insight:
      'Only use these when something simpler is clearly too slow for the limits. Each one costs more to build so that the repeated questions get cheap.',
  },
};
