# AP Calculus BC Resources

## Knowledge

- [Course outline: AP Calculus BC, Omniguides by NOX (local copy: `course-outline.md`)](https://omninox.org/course-outlines/ap-calculus-bc/en/)
  Full unit and topic map for the 2026-27 BC course, with learning objectives, required knowledge, and page numbers into the College Board Course and Exam Description (CED). Use for: planning the study order and checking coverage. This is a third-party outline, not an official College Board source. Use the CED for final wording.
- [Course notes: "Improper Rational Functions and Long Division", UT Austin M408S](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-4-8.php)
  University course notes. States the method: if the numerator's degree is at least the denominator's, divide to get P/Q = S + R/Q, with the degree of R less than Q. Use for: the core method and the reasoning behind it. Primary source for lesson 0001.
- [Course notes: "Integration by Parts", UT Austin M408S](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-1-2.php)
  Derives the formula from the product rule and states it as $\int u\,dv = uv - \int v\,du$. Use for: the formula and its reasoning. Primary source for lesson 0002.
- [Course notes: "Integration by Parts with a definite integral" and "Going in Circles", UT Austin M408S](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-1-5.php)
  Definite integrals by parts, and the cyclic method (for example $\int \sin^2 x\,dx$ by parts twice). Use for: Part 2 of integration by parts (lesson 0003). Pages: [LM7-1-5](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-1-5.php), [LM7-1-7](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-1-7.php).
  **Error found (checked 2026-11-14):** LM7-1-5 states $\int x\ln x\,dx = x\ln x - \tfrac14 x^2 + C$. Differentiating gives $\ln x + 1 - \tfrac{x}{2} \ne x\ln x$. The correct antiderivative is $\tfrac{x^2}{2}\ln x - \tfrac{x^2}{4} + C$, so $\int_1^e x\ln x\,dx = \tfrac{e^2}{4} + \tfrac14$, not the page's $e - \tfrac{e^2}{4} + \tfrac14$. Do not use that page's worked value. Lesson 0003 has the correction.
- [OpenStax Calculus Volume 2, Section 3.1: Integration by Parts](https://openstax.org/books/calculus-volume-2/pages/3-1-integration-by-parts)
  Open textbook (CC BY). Covers the LIATE rule, repeated parts, and cases where LIATE does not work. Use for: a second method source and extra practice for Part 2.
- [Course notes: "Partial Fractions: Linear Factors", UT Austin M408S](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-4-3.php)
  Gives the setup rule for each linear factor, the plug-in method for the constants, and the example $\int \frac{6}{x^2-1}\,dx$. Use for: the method and its reasoning. Primary source for lesson 0005. Overview page: [LM7-4-2](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-4-2.php).
- [Paul's Online Math Notes: "Partial Fractions", Lamar University](https://tutorial.math.lamar.edu/classes/calcii/partialfractions.aspx)
  Second method source. Example 1, $\int \frac{3x+11}{x^2-x-6}\,dx = 4\ln|x-3| - \ln|x+2| + C$, is used as practice in lesson 0005. Use for: cross-checking the steps. Its section on repeated factors is outside the course scope.
- [Course notes: "Improper Integrals", Type 1, UT Austin M408S](https://web.ma.utexas.edu/users/m408s/m408d/CurrentWeb/LM7-8-2.php)
  Defines improper integrals with infinite limits as limits of ordinary integrals, and says $\infty$ is "a process, not a number." Use for: the definition and the convergence rule. Primary source for lesson 0006.
- [Course notes: "Improper Integrals", Type 2, UT Austin M408S](https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-8-4.php)
  Defines integrals with discontinuous integrands, uses $\int_{-1}^1 \frac{dx}{x^2}$ as its example, and gives the rule for splitting at an interior point. Use for: the definition and the split rule. Primary source for lesson 0007.
- [Paul's Online Math Notes: "Improper Integrals", Lamar University](https://tutorial.math.lamar.edu/classes/calcii/improperintegrals.aspx)
  Second source. Worked example: $\int_1^{\infty} \frac{1}{x^2}\,dx = 1$, computed by replacing $\infty$ with $t$. Use for: cross-checking the method. Its comparison-test section is outside the course scope.
- [College Board: AP Calculus AB and BC Course and Exam Description](https://apcentral.collegeboard.org/media/pdf/ap-calculus-ab-and-bc-course-and-exam-description.pdf)
  Official exam scope. Use for: confirming which topics are on the BC exam. Not yet read in a session, because the PDF could not be loaded. Check it before relying on the topic list.

- [OpenStax Calculus Volume 1, Section 5.6: Integrals Involving Exponential and Logarithmic Functions](https://openstax.org/books/calculus-volume-1/pages/5-6-integrals-involving-exponential-and-logarithmic-functions)
  Open textbook (CC BY-NC-SA). Shows the rule $\int x^{-1}\,dx = \ln|x| + C$ and the worked example $\int_0^{\pi/2}\frac{\sin x}{1+\cos x}\,dx = \ln 2$, which uses the $u$-substitution $u = 1+\cos x$. Exercises 332 and 356 cover $\int\tan\theta\,d\theta$ and $\int_0^{\pi/4}\tan x\,dx$. Use for: the $u = \cos x$ move for $\int\tan x\,dx$ (lesson 0004). Primary source for lesson 0004. The book does not work out $\int\tan x\,dx$ in the text, so the lesson derives it.
- [OpenStax Calculus Volume 1, Section 5.3: The Fundamental Theorem of Calculus](https://openstax.org/books/calculus-volume-1/pages/5-3-the-fundamental-theorem-of-calculus)
  Open textbook. Gives the average value of a function, $f_{\text{avg}} = \frac{1}{b-a}\int_a^b f(x)\,dx$ (formula 5.15), with a worked example. Use for: the average value formula (lesson 0004, part c).

- [OpenStax Calculus Volume 2, Section 4.1: Basics of Differential Equations](https://openstax.org/books/calculus-volume-2/pages/4-1-basics-of-differential-equations)
  Open textbook (CC BY). Defines a differential equation, a solution (a function that satisfies the equation when substituted), general and particular solutions, and initial-value problems. Use for: the definitions and the verification method. Primary source for lesson 0008 (topic 7.2). It does not teach turning word problems into equations, so lesson 0008 works those out (topic 7.1).
- [OpenStax Calculus Volume 2, Section 4.2: Direction Fields and Numerical Methods](https://openstax.org/books/calculus-volume-2/pages/4-2-direction-fields-and-numerical-methods)
  Open textbook (CC BY). The "Creating Direction Fields" part draws segments on a grid, the same method as lesson 0009. Its worked example is $T' = -0.4(T-72)$. Use for: drawing and reading slope fields. Primary source for lesson 0009 (topic 7.3, part 1). The Euler's Method subsection is the primary source for lesson 0010 (topic 7.5).
- [OpenStax Calculus Volume 2, Section 4.3: Separable Equations](https://openstax.org/books/calculus-volume-2/pages/4-3-separable-equations)
  Open textbook (CC BY). Defines a separable differential equation $y' = f(x)g(y)$, explains the method of separation of variables, and works through Example 4.10 ($y' = (x^2 - 4)(3y + 2)$) for general solutions and Example 4.11 ($y' = (2x + 3)(y^2 - 4),\ y(0) = -1$) for initial-value problems. Primary source for lessons 0011 (topic 7.6) and 0012 (topic 7.7), and secondary source for Newton's Law of Cooling in lesson 0013 (topic 7.8).
- [OpenStax Calculus Volume 1, Section 6.8: Exponential Growth and Decay](https://openstax.org/books/calculus-volume-1/pages/6-8-exponential-growth-and-decay)
  Open textbook (CC BY-NC-SA). Covers exponential growth ($y = y_0 e^{kt}$), doubling time ($\ln 2 / k$), exponential decay, half-life ($\ln 2 / |k|$), and Newton's Law of Cooling. Primary source for lesson 0013 (topic 7.8).
- [OpenStax Calculus Volume 2, Section 4.4: The Logistic Equation](https://openstax.org/books/calculus-volume-2/pages/4-4-the-logistic-equation)
  Open textbook (CC BY). Covers environmental carrying capacity, the logistic differential equation $dP/dt = rP(1 - P/K)$, equilibrium and direction-field interpretation without solving, fastest growth at $P = K/2$, and solving via separation of variables and partial fractions. Primary source for lesson 0014 (topic 7.9, BC only).
- [Mr. Bean Calculus: Logistic Growth Differential Equations (YouTube)](https://youtu.be/DaBVapQZ948)
  Video lesson covering carrying capacity ($L$), inflection point maximum growth rate ($L/2$), concavity regimes before and after $L/2$, converting between $kP(1 - P/L)$ and $\frac{k}{L}P(L - P)$ and $rP - kP^2$ ($L = r/k$), and fitting $k$ from rate data. Source transcript used for interactive game `games/half-full-ponds/`.

- [OpenStax Calculus Volume 1, Section 6.1: Areas between Curves](https://openstax.org/books/calculus-volume-1/pages/6-1-areas-between-curves)
  Open textbook (CC BY-NC-SA). Theorem 6.1 gives $A = \int_a^b [f(x) - g(x)]\,dx$ for $f \ge g$ on $[a,b]$, derived from a Riemann sum of vertical strips. Example 6.2 finds the intersections first to set the limits. Use for: the top-minus-bottom formula and the intersection step. Primary source for lesson 0015 (topic 8.4).

- [OpenStax Calculus Volume 1, Section 6.2: Determining Volumes by Slicing](https://openstax.org/books/calculus-volume-1/pages/6-2-determining-volumes-by-slicing)
  Open textbook (CC BY-NC-SA). Covers the slicing method, the disk method (formula 6.3, Examples 6.8 and 6.9, y-axis rule), and the washer method (formula 6.5, Example 6.10, y-axis rule). Use for: disc and washer rules and worked examples. Primary source for lessons 0016 (topic 8.9) and 0017 (topic 8.11).

- [OpenStax Calculus Volume 3, Section 1.1: Parametric Equations](https://openstax.org/books/calculus-volume-3/pages/1-1-parametric-equations)
  Open textbook (CC BY). Defines parametric equations, graphs them, eliminates the parameter, and parametrizes a curve. Use for: the definition of a parameter and the "old way" of eliminating it (lesson 0018). It does not contain the parametric derivative formulas; use Paul's page below for those.
- [Paul's Online Math Notes: Tangents with Parametric Equations](https://tutorial.math.lamar.edu/classes/calcii/paratangent.aspx)
  Derives $\dfrac{dy}{dx} = \dfrac{dy/dt}{dx/dt}$ from the chain rule, then $\dfrac{d^2y}{dx^2} = \dfrac{\frac{d}{dt}(dy/dx)}{dx/dt}$. It explicitly warns that $\dfrac{d^2y}{dx^2} \ne \dfrac{d^2y/dt^2}{d^2x/dt^2}$. Primary source for lesson 0018 (Topics 9.1 and 9.2).
- [Paul's Online Math Notes: Arc Length with Parametric Equations](https://tutorial.math.lamar.edu/classes/calcii/paraarclength.aspx)
  Derives $L = \displaystyle\int_\alpha^\beta \sqrt{(dx/dt)^2 + (dy/dt)^2}\,dt$ and states the assumption that the curve is traced exactly once as $t$ increases. Primary source for Topic 9.3 in lesson 0019.
- [Paul's Online Math Notes: Vector Functions](https://tutorial.math.lamar.edu/classes/calcii/vectorfunctions.aspx)
  Defines vector-valued functions $\vec r(t) = \langle f(t),g(t)\rangle$, their domains, and graphs; explains that a vector function can be split into parametric equations. Use for: the definition in Topic 9.4 (lesson 0019).
- [Paul's Online Math Notes: Calculus with Vector Functions](https://tutorial.math.lamar.edu/classes/calcii/vectorfcnscalculus.aspx)
  Gives the component-by-component derivative $\vec r'(t) = \langle f'(t),g'(t),h'(t)\rangle$ and the standard differentiation rules for vector functions. Use for: Topic 9.4 derivatives (lesson 0019). The integral part belongs to Topic 9.5, not yet taught.
- [Paul's Online Math Notes: Velocity and Acceleration](https://tutorial.math.lamar.edu/classes/calcii/velocity_acceleration.aspx)
  Defines $\vec v(t) = \vec r'(t)$, $\vec a(t) = \vec r''(t)$, and speed as $v = \|\vec v(t)\|$. Use for: the motion meaning in Topic 9.4 (lesson 0019). Its tangential/normal acceleration and curvature sections are outside the AP scope.

- [Paul's Online Math Notes: Velocity and Acceleration](https://tutorial.math.lamar.edu/classes/calcii/velocity_acceleration.aspx) (also listed above for 9.4)
  Example 1 integrates an acceleration vector to get velocity and position, using an initial velocity and an initial position. Primary source for lesson 0020 (Topic 9.5). Its tangential and normal acceleration components are outside the AP BC scope.
- [OpenStax Calculus Volume 3, Section 3.2: Calculus of Vector-Valued Functions](https://openstax.org/books/calculus-volume-3/pages/3-2-calculus-of-vector-valued-functions)
  Open textbook (CC BY). States the indefinite and definite integrals of vector-valued functions componentwise (formula 3.8), and that each component of an indefinite integral has its own constant. Secondary source for lesson 0020 (Topic 9.5). It does not discuss displacement versus distance.
- [Paul's Online Math Notes: Arc Length with Vector Functions](https://tutorial.math.lamar.edu/classes/calcii/vectorarclength.aspx)
  Gives arc length as $L = \int_a^b \|\vec r\,'(t)\|\,dt$. Use for: distance traveled in Topic 9.6 (lesson 0020), since distance equals arc length for a path traced once.

## Wisdom (Communities)

- None listed yet. Ask the user before adding any.

## Gaps

- Released AP Calculus BC free-response questions on integration by long division and partial fractions. Needed for exam-style practice.
