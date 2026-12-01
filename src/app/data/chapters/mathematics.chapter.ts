import { Chapter } from '../../core/models/chapter.models';

export const MATHEMATICS: Chapter = {
  slug: 'mathematics',
  title: 'Mathematics for DSA',
  shortTitle: 'Mathematics',
  level: 'Foundations',
  order: 4,
  stage: 'mathematics',
  readingMinutes: 26,
  definition: {
    heading: 'What maths you actually need',
    text:
      'Not a maths course — four small tools that keep reappearing: **counting** (how many arrangements exist), **modular arithmetic** (remainders, for hashing and for keeping numbers from overflowing), **prime factorisation and GCD** (the arithmetic behind divisibility questions), and **logarithms** (the reason halving something repeatedly is fast). Everything here exists because an algorithm elsewhere in the course needs it.',
  },
  summary:
    'The bits of maths that keep coming up: GCD, primes, remainders (mod), counting arrangements and a few bit tricks. Each one can replace a slow brute-force loop.',
  objectives: [
    'Compute GCD and LCM efficiently and explain why the Euclidean algorithm terminates',
    'Generate all primes up to a million with a sieve',
    'Work under a modulus without overflowing, including division by modular inverse',
    'Compute large powers in logarithmic time',
    'Use XOR properties to solve problems with no extra memory',
  ],
  prerequisites: ['complexity'],
  sections: [
    {
      id: 'divisibility',
      title: 'Divisibility, factors and multiples',
      blocks: [
        {
          kind: 'callout',
          tone: 'note',
          title: 'In plain words',
          text: 'A handful of school-level maths facts that turn slow loops into one-line formulas. You do not need advanced maths for interviews; you need these specific few things, and they come up constantly.',
        },
        {
          kind: 'para',
          text: '`a` divides `b` when `b % a == 0`. Almost every number-theory problem is a question about divisors dressed up, so the first tool is finding them quickly.',
        },
        {
          kind: 'para',
          text: 'Divisors come in pairs: if `d` divides `n`, so does `n / d`. One of the pair is always at most the square root of `n`, so you only need to test up to `sqrt(n)`.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'All divisors of n in O(sqrt n)',
          source: `List<Integer> divisors = new ArrayList<>();
for (int d = 1; (long) d * d <= n; d++) {
    if (n % d == 0) {
        divisors.add(d);
        if (d != n / d) divisors.add(n / d);   // avoid adding sqrt(n) twice
    }
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `divisors = []

d = 1
while d * d <= n:
    if n % d == 0:
        divisors.append(d)
        if d != n // d:
            divisors.append(n // d)   # avoid adding sqrt(n) twice
    d += 1`,
        },
        {
          kind: 'callout',
          tone: 'trap',
          text: 'Write the loop condition as `(long) d * d <= n`, not `d <= Math.sqrt(n)`. The square root returns a floating-point value, and rounding at the boundary silently drops a divisor.',
        },
        {
          kind: 'diagram',
          caption: 'Divisor pairs of 36 mirror around the square root.',
          art: `n = 36,  sqrt(36) = 6

  1  x 36
  2  x 18
  3  x 12
  4  x  9
  6  x  6      <- the pivot; every pair below is a mirror of one above`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Grid layouts are a divisibility problem. Splitting 24 product cards into equal rows means finding the divisors of 24 — rows of 2, 3, 4, 6, 8 or 12 — which is why so many design grids use 12 or 24 columns: those numbers divide in many ways.',
        },
      ],
    },
    {
      id: 'gcd-lcm',
      title: 'GCD, LCM and the Euclidean algorithm',
      blocks: [
        {
          kind: 'para',
          text: 'The greatest common divisor of `a` and `b` is the largest number dividing both. Testing every candidate is `O(min(a, b))`. Euclid does it in `O(log min(a, b))` with one observation: **any common divisor of `a` and `b` also divides `a % b`**.',
        },
        {
          kind: 'loop',
          title: 'Euclid’s algorithm',
          init: 'Take `a` and `b`',
          test: '`b ≠ 0`?',
          cases: [
            {
              when: 'yes',
              then: 'Replace the pair: `(a, b) = (b, a mod b)`',
            },
          ],
          exit: '`gcd = a` — and `lcm = a / gcd × b`',
          caption: 'Each step at least halves the larger number every two rounds, so it takes `O(log min(a, b))` steps.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Two lines, logarithmic time',
          source: `int gcd(int a, int b) {
    return b == 0 ? a : gcd(b, a % b);
}

long lcm(int a, int b) {
    return (long) a / gcd(a, b) * b;   // divide first, or you overflow
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `from math import gcd, lcm

# Both ship with Python. Written out, the recursion is two lines:
def my_gcd(a: int, b: int) -> int:
    return a if b == 0 else my_gcd(b, a % b)`,
        },
        {
          kind: 'diagram',
          caption: 'gcd(48, 18): the remainder shrinks fast, which is where the log comes from.',
          art: `gcd(48, 18) -> 48 % 18 = 12
gcd(18, 12) -> 18 % 12 =  6
gcd(12,  6) -> 12 %  6 =  0
gcd( 6,  0) -> 6`,
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why it terminates quickly',
          text: 'After two steps the larger value is at least halved, so the number of steps is bounded by about `2 * log2(min(a, b))`. For values under a billion that is roughly sixty operations.',
        },
        {
          kind: 'list',
          items: [
            '`gcd(a, 0) = a`, which is the base case and also the identity you use when folding an array.',
            '`gcd(a, b) * lcm(a, b) = a * b`, which is where the LCM formula comes from.',
            'GCD of a whole array: fold it — `g = gcd(g, x)` for each element.',
            'Two numbers are **coprime** when their GCD is 1.',
          ],
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Two buses that leave a stop every 12 and every 18 minutes next leave together after `lcm(12, 18) = 36` minutes. The same calculation tells a scheduler when two periodic jobs will collide, and screen-resolution tools use the GCD to reduce 1920×1080 to its 16:9 aspect ratio.',
        },
      ],
    },
    {
      id: 'primes',
      title: 'Primes and the sieve',
      blocks: [
        {
          kind: 'para',
          text: 'Testing one number for primality takes `O(sqrt n)`. Testing every number up to `n` that way is `O(n sqrt n)`, which is far too slow. The Sieve of Eratosthenes marks composites instead of testing them.',
        },
        {
          kind: 'visual',
          name: 'sieve',
          caption: 'Each prime crosses out its own multiples, starting at its square. What is never crossed is prime.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Single primality test',
          source: `boolean isPrime(int n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;
    for (int d = 3; (long) d * d <= n; d += 2)
        if (n % d == 0) return false;
    return true;
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def is_prime(n: int) -> bool:
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2

    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d += 2

    return True`,
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Sieve of Eratosthenes - all primes below n in about O(n log log n)',
          source: `boolean[] composite = new boolean[n + 1];
for (int p = 2; (long) p * p <= n; p++) {
    if (composite[p]) continue;
    for (int multiple = p * p; multiple <= n; multiple += p)
        composite[multiple] = true;      // start at p*p; smaller multiples are done
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `composite = [False] * (n + 1)

p = 2
while p * p <= n:
    if not composite[p]:
        for multiple in range(p * p, n + 1, p):   # start at p*p; smaller ones are done
            composite[multiple] = True
    p += 1`,
        },
        {
          kind: 'diagram',
          caption: 'Each prime crosses out its own multiples; the survivors are prime.',
          art: `2  3  4  5  6  7  8  9 10 11 12 13 14 15 16
p=2:      X     X     X     X     X     X     X
p=3:               X        X        X        (9, 12, 15)
survivors: 2 3 5 7 11 13`,
        },
        {
          kind: 'callout',
          tone: 'key',
          text: 'Whenever a problem asks about primes for many values, sieve once and answer in `O(1)` each. Storing the smallest prime factor during the sieve also gives you full factorisation in `O(log n)` per query.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Prime factorisation of a single number',
          source: `for (int d = 2; (long) d * d <= n; d++) {
    while (n % d == 0) { factors.add(d); n /= d; }
}
if (n > 1) factors.add(n);   // whatever remains is prime`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `factors = []

d = 2
while d * d <= n:
    while n % d == 0:
        factors.append(d)
        n //= d
    d += 1

if n > 1:
    factors.append(n)      # whatever remains is prime`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'The RSA keys that protect HTTPS connections are built from two very large primes. The security rests on the fact that multiplying them is instant while factoring the product back apart is, as far as anyone knows, infeasible at that size.',
        },
      ],
    },
    {
      id: 'modular',
      title: 'Modular arithmetic',
      blocks: [
        {
          kind: 'para',
          text: 'Problems ask for answers "modulo 10^9 + 7" because exact answers overflow long before the input is large. Taking the modulus at every step keeps values small, and the arithmetic still works — for addition, subtraction and multiplication.',
        },
        {
          kind: 'table',
          headers: ['Operation', 'Rule'],
          rows: [
            ['Addition', '`(a + b) % m = ((a % m) + (b % m)) % m`'],
            ['Subtraction', '`(a - b) % m = ((a % m) - (b % m) + m) % m`'],
            ['Multiplication', '`(a * b) % m = ((a % m) * (b % m)) % m`'],
            ['Division', 'not direct — multiply by the modular inverse'],
          ],
        },
        {
          kind: 'callout',
          tone: 'trap',
          title: 'Two traps that cost marks',
          text: 'In Java and C++, `-3 % 5` is `-2`, not `3`. Add `m` before taking the modulus again. And multiply in 64-bit: `(int) a * (int) b` overflows before the modulus is ever applied.',
        },
        {
          kind: 'para',
          text: '`10^9 + 7` is chosen because it is prime and because the product of two values below it still fits in a signed 64-bit integer.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A clock is arithmetic modulo 12: nine hours after 7 o\'clock is 4 o\'clock. Hash tables use the same operation to turn a huge hash value into a bucket index with `hash % capacity`, and check digits on ISBNs and credit card numbers are modular sums designed to catch a mistyped digit.',
        },
      ],
    },
    {
      id: 'fast-power',
      title: 'Fast exponentiation and modular inverse',
      blocks: [
        {
          kind: 'para',
          text: 'Computing `a^b` by multiplying `b` times is `O(b)`. Squaring repeatedly makes it `O(log b)`, using the identity `a^b = (a^(b/2))^2`, with one extra factor of `a` when `b` is odd.',
        },
        {
          kind: 'loop',
          title: 'Fast exponentiation, xⁿ',
          init: '`result = 1`, `base = x`, `e = n`',
          test: '`e > 0`?',
          cases: [
            {
              when: 'e is odd',
              then: '`result = result × base`',
            },
            {
              when: 'then, always',
              then: '`base = base × base`, `e = e / 2`',
            },
          ],
          exit: 'Return `result` — only `O(log n)` multiplications.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Binary exponentiation under a modulus',
          source: `long power(long base, long exp, long mod) {
    long result = 1;
    base %= mod;
    while (exp > 0) {
        if ((exp & 1) == 1) result = result * base % mod;
        base = base * base % mod;
        exp >>= 1;
    }
    return result;
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def power(base: int, exp: int, mod: int) -> int:
    result = 1
    base %= mod

    while exp > 0:
        if exp & 1:
            result = result * base % mod
        base = base * base % mod
        exp >>= 1

    return result

# Python ships this too: pow(base, exp, mod)`,
        },
        {
          kind: 'diagram',
          caption: '3^13: the binary form of the exponent picks which squares to multiply.',
          art: `13 = 1101 in binary

bit 0 (1): multiply by 3^1
bit 1 (0): skip 3^2
bit 2 (1): multiply by 3^4
bit 3 (1): multiply by 3^8

3^13 = 3^1 * 3^4 * 3^8`,
        },
        {
          kind: 'para',
          text: 'For a **prime** modulus `m`, Fermat\'s little theorem gives the modular inverse directly: `a^(m-2) mod m` behaves as division by `a`. That is what turns factorial-based combinatorics into modular arithmetic.',
        },
        {
          kind: 'code',
          language: 'java',
          source: `long inverse(long a, long mod) {   // mod must be prime
    return power(a, mod - 2, mod);
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `def inverse(a: int, mod: int) -> int:     # mod must be prime
    return pow(a, mod - 2, mod)

# Python also does it directly: pow(a, -1, mod)`,
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Every HTTPS handshake that uses RSA or Diffie-Hellman raises numbers hundreds of digits long to powers hundreds of digits long, modulo another such number. Multiplying one step at a time would never finish; square-and-multiply does it in a few thousand multiplications.',
        },
      ],
    },
    {
      id: 'combinatorics',
      title: 'Counting: permutations and combinations',
      blocks: [
        {
          kind: 'table',
          headers: ['Question', 'Formula', 'Meaning'],
          rows: [
            ['Arrange all n items', '`n!`', 'order matters, use everything'],
            ['Arrange r of n', '`n! / (n-r)!`', 'order matters, pick r'],
            ['Choose r of n', '`n! / (r! (n-r)!)`', 'order does not matter'],
            ['Subsets of a set', '`2^n`', 'each element is in or out'],
            ['Sequences of length r from k symbols', '`k^r`', 'repetition allowed'],
          ],
        },
        {
          kind: 'para',
          text: 'The identity `C(n, r) = C(n-1, r-1) + C(n-1, r)` says: either the last item is chosen or it is not. That single line is both Pascal\'s triangle and your first DP recurrence.',
        },
        {
          kind: 'code',
          language: 'java',
          caption: "Pascal's triangle - every binomial coefficient up to n, no division needed",
          source: `long[][] c = new long[n + 1][n + 1];
for (int i = 0; i <= n; i++) {
    c[i][0] = 1;
    for (int j = 1; j <= i; j++)
        c[i][j] = (c[i - 1][j - 1] + c[i - 1][j]) % MOD;
}`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `c = [[0] * (n + 1) for _ in range(n + 1)]

for i in range(n + 1):
    c[i][0] = 1
    for j in range(1, i + 1):
        c[i][j] = (c[i - 1][j - 1] + c[i - 1][j]) % MOD

# or, exactly and without a table: math.comb(n, k)`,
        },
        {
          kind: 'check',
          question: 'Why does `2^n` count subsets?',
          answer: 'Each of the `n` elements is independently either in the subset or out of it, giving two choices per element and `2 * 2 * ... * 2 = 2^n` combinations. This is also why bitmasks and subsets go together: an `n`-bit number is exactly one subset.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'A 4-digit PIN has `10^4 = 10,000` possibilities, which is why banks lock the card after a few wrong guesses. A 6-number lottery drawn from 49 has `C(49, 6)` — nearly 14 million — combinations, and that one binomial coefficient is the entire reason the odds are so bad.',
        },
      ],
    },
    {
      id: 'logs',
      title: 'Logarithms, and why they appear everywhere',
      blocks: [
        {
          kind: 'para',
          text: '`log_b(n)` answers "how many times can I divide `n` by `b` before reaching 1". Any algorithm that repeatedly halves its work has a logarithm in its complexity, which is why `log` shows up in binary search, balanced trees, heaps and divide and conquer.',
        },
        {
          kind: 'table',
          headers: ['n', 'log2(n)', 'Meaning'],
          rows: [
            ['16', '4', '4 halvings'],
            ['1,024', '10', ''],
            ['1,000,000', '~20', 'a million items, twenty comparisons'],
            ['1,000,000,000', '~30', 'a billion items, thirty comparisons'],
          ],
        },
        {
          kind: 'callout',
          tone: 'note',
          text: 'The base is irrelevant in Big-O, because changing base only multiplies by a constant. `log2 n`, `log10 n` and `ln n` are all `O(log n)`.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Doubling your user base from one million to two million adds just one more step to a binary search or one more level to a balanced index. That is why well-indexed databases stay fast as they grow, and the decibel and Richter scales use logs for the same reason: to make enormous ranges manageable.',
        },
      ],
    },
    {
      id: 'bits',
      title: 'Bit manipulation basics',
      blocks: [
        {
          kind: 'para',
          text: 'Numbers are binary underneath, and reading them that way makes some problems trivial.',
        },
        {
          kind: 'table',
          headers: ['Goal', 'Expression'],
          rows: [
            ['Test bit `i`', '`(n >> i) & 1`'],
            ['Set bit `i`', '`n | (1 << i)`'],
            ['Clear bit `i`', '`n & ~(1 << i)`'],
            ['Toggle bit `i`', '`n ^ (1 << i)`'],
            ['Is `n` a power of two', '`n > 0 && (n & (n - 1)) == 0`'],
            ['Remove the lowest set bit', '`n & (n - 1)`'],
            ['Isolate the lowest set bit', '`n & -n`'],
            ['Multiply / divide by 2', '`n << 1` / `n >> 1`'],
            ['Is `n` odd', '`(n & 1) == 1`'],
          ],
        },
        {
          kind: 'callout',
          tone: 'why',
          title: 'Why `n & (n - 1)` clears the lowest set bit',
          text: 'Subtracting one flips the lowest set bit to 0 and turns every zero below it into 1. Anding the two keeps only the bits above, so counting set bits becomes a loop that runs once per set bit rather than once per bit.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'Linux file permissions are bits: `chmod 755` is read-write-execute for the owner (`111`), read-execute for everyone else (`101`). Feature flags, network subnet masks and the permission sets in many apps are stored the same way — one integer, one bit per yes-or-no.',
        },
      ],
    },
    {
      id: 'xor',
      title: 'XOR: the operator worth knowing properly',
      blocks: [
        {
          kind: 'para',
          text: 'XOR returns 1 when exactly one input is 1. Four properties make it a problem-solving tool rather than a curiosity.',
        },
        {
          kind: 'figure',
          height: 208,
          label: 'Two bit rows combined with XOR, producing ones only where they differ',
          caption: 'Those two identities are the reason the single-number trick works.',
          body: `<defs>
  <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
    <path class="dg-head" d="M0 0 L10 5 L0 10 z" />
  </marker>
</defs>
<text x="0" y="18" class="dg-s" text-anchor="start">XOR cancels in pairs, which is why the loner survives</text>
<text x="50" y="60" class="dg-t" text-anchor="middle">a</text>
<rect x="100" y="34" width="44" height="38" rx="4" class="dg-box" />
<text x="122" y="57.5" class="dg-t" text-anchor="middle">1</text>
<rect x="150" y="34" width="44" height="38" rx="4" class="dg-box" />
<text x="172" y="57.5" class="dg-t" text-anchor="middle">0</text>
<rect x="200" y="34" width="44" height="38" rx="4" class="dg-box" />
<text x="222" y="57.5" class="dg-t" text-anchor="middle">1</text>
<rect x="250" y="34" width="44" height="38" rx="4" class="dg-box" />
<text x="272" y="57.5" class="dg-t" text-anchor="middle">1</text>
<text x="50" y="108" class="dg-t" text-anchor="middle">b</text>
<rect x="100" y="82" width="44" height="38" rx="4" class="dg-box" />
<text x="122" y="105.5" class="dg-t" text-anchor="middle">1</text>
<rect x="150" y="82" width="44" height="38" rx="4" class="dg-box" />
<text x="172" y="105.5" class="dg-t" text-anchor="middle">1</text>
<rect x="200" y="82" width="44" height="38" rx="4" class="dg-box" />
<text x="222" y="105.5" class="dg-t" text-anchor="middle">0</text>
<rect x="250" y="82" width="44" height="38" rx="4" class="dg-box" />
<text x="272" y="105.5" class="dg-t" text-anchor="middle">1</text>
<text x="50" y="156" class="dg-m" text-anchor="middle">a ^ b</text>
<rect x="100" y="130" width="44" height="38" rx="4" class="dg-box" />
<text x="122" y="153.5" class="dg-t" text-anchor="middle">0</text>
<rect x="150" y="130" width="44" height="38" rx="4" class="dg-fill" />
<text x="172" y="153.5" class="dg-t" text-anchor="middle">1</text>
<rect x="200" y="130" width="44" height="38" rx="4" class="dg-fill" />
<text x="222" y="153.5" class="dg-t" text-anchor="middle">1</text>
<rect x="250" y="130" width="44" height="38" rx="4" class="dg-box" />
<text x="272" y="153.5" class="dg-t" text-anchor="middle">0</text>
<path class="dg-line" d="M96 126 L300 126" />
<text x="420" y="60" class="dg-m" text-anchor="start">x ^ x = 0</text>
<text x="420" y="88" class="dg-m" text-anchor="start">x ^ 0 = x</text>
<text x="420" y="116" class="dg-s" text-anchor="start">order does not matter</text>
<text x="420" y="140" class="dg-s" text-anchor="start">so every pair vanishes</text>
<text x="0" y="196" class="dg-s" text-anchor="start">one differing bit gives a 1 — that is the whole definition</text>`,
        },
        {
          kind: 'list',
          items: [
            '`a ^ a = 0` — a value cancels itself.',
            '`a ^ 0 = a` — zero is the identity.',
            'It is **commutative and associative**, so order does not matter.',
            'It is its own inverse: `a ^ b ^ b = a`.',
          ],
        },
        {
          kind: 'code',
          language: 'java',
          caption: 'Every value appears twice except one - find it in O(n) time, O(1) space',
          source: `int result = 0;
for (int value : a) result ^= value;
return result;   // pairs cancel, the lone value survives`,
        },
        {
          kind: 'code',
          language: 'python',
          source: `from functools import reduce
from operator import xor

return reduce(xor, a, 0)   # pairs cancel, the lone value survives`,
        },
        {
          kind: 'para',
          text: 'The same cancellation gives you the missing number in `0..n`, swapping two variables without a temporary, and prefix XOR for subarray questions — `xor[l..r] = prefix[r] ^ prefix[l-1]`, exactly like prefix sums.',
        },
        {
          kind: 'check',
          question: 'Every value appears twice except two. How do you find both in linear time and constant space?',
          answer: 'XOR everything: the result is `x ^ y` for the two unique values. Any set bit in it is a bit where `x` and `y` differ, so take the lowest set bit with `d = r & -r`, split the array into elements with that bit set and not set, and XOR each group separately.',
        },
        {
          kind: 'callout',
          tone: 'real',
          text:
            'RAID 5 storage keeps a parity block that is the XOR of the data blocks beside it. When one disk dies, XOR-ing the survivors with the parity rebuilds the missing data exactly — the same cancellation that finds the one missing number in an array.',
        },
        {
          kind: 'decide',
          title: 'Which maths tool does this problem want?',
          start: 'A problem with numbers in it.',
          questions: [
            {
              ask: 'Must the answer be given modulo 10⁹ + 7?',
              yes: '**Modular arithmetic** — reduce after every `+` and `×`.',
            },
            {
              ask: 'Do you need `aⁿ` for a huge `n`, or a division under a modulus?',
              yes: '**Fast exponentiation**; divide with the **modular inverse** `a^(p−2) mod p`.',
            },
            {
              ask: 'Are you counting arrangements or choices?',
              yes: '**Combinatorics** — precompute factorials for `nCr`.',
            },
            {
              ask: 'Many primality checks, or factoring many numbers up to `N`?',
              yes: 'Run the **sieve** once, then answer each in `O(1)`.',
            },
            {
              ask: 'Do things need to divide evenly, line up or repeat together?',
              yes: '**GCD / LCM** with Euclid.',
            },
            {
              ask: 'Find the one value without a partner, or flip flags cheaply?',
              yes: '**XOR** and bit tricks.',
            },
          ],
          otherwise: 'Plain arithmetic — but check for overflow and use 64-bit integers.',
        },
      ],
    },
  ],
  keyTakeaways: [
    'Divisors pair around the square root, so testing up to `sqrt(n)` finds all of them.',
    'Euclid computes GCD in logarithmic time; LCM follows from `gcd * lcm = a * b`.',
    'Sieve once to answer many prime questions; store smallest prime factors to factorise fast.',
    'Under a modulus, take the remainder at every step, fix negative remainders, and multiply in 64-bit.',
    'Binary exponentiation gives large powers in `O(log b)` — and the modular inverse for a prime modulus.',
    "`C(n,r) = C(n-1,r-1) + C(n-1,r)` is both Pascal's triangle and your first recurrence.",
    'A logarithm counts halvings, which is why it appears in every divide-and-conquer cost.',
    'XOR cancels duplicates, is order independent, and is its own inverse.',
  ],
};
