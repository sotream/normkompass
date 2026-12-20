# ask-page Specification

## Purpose

Let a person ask a question in a browser and check the answer against its quoted sources, with refusals and errors told apart, without third-party requests, and intended for local use.

## Requirements

### Requirement: Question page served by the API
The API application SHALL serve one web page at its root address, on the same origin as `POST /ask`, where a person can type a question and send it to `POST /ask`, and the page SHALL NOT contain or request an answer-model key.

#### Scenario: Page is served
- **WHEN** a client requests the root address of a running API
- **THEN** the response is the question page

#### Scenario: No key in the browser
- **WHEN** the page and the requests it makes are inspected
- **THEN** no model key appears in them, and no request goes to another address than the API's own

### Requirement: Answer with citations
When the response is not a refusal, the page SHALL show the answer, the `stand` text, and for every citation its source, its path, a link to its URL and its quote exactly as returned.

#### Scenario: Cited answer
- **WHEN** the API returns an answer with one citation of source "UStG" and path "§ 14 Abs. 1"
- **THEN** the page shows the answer and a citation that names "UStG § 14 Abs. 1", links to the returned URL and shows the returned quote with the quote marked

#### Scenario: Markup in a response
- **WHEN** a returned answer or quote contains HTML
- **THEN** it is shown as text and not interpreted

### Requirement: Refusal is shown as a refusal
When the response has `refused` set, the page SHALL say that the corpus does not support an answer or that the answer could not be verified, SHALL show no answer text and no citations, and SHALL look different from an error by wording and by an icon or heading, not by colour alone.

#### Scenario: Refused question
- **WHEN** the API returns a refusal
- **THEN** the page shows the refusal message and no answer or citation

### Requirement: Errors and loading
The page SHALL show a loading state while a request is pending and SHALL disable sending a second request meanwhile. It SHALL show a distinct message with a retry action for an empty or too long question (400), too many requests (429), a model that is not configured (503), any other failure status, and an API that cannot be reached.

#### Scenario: Model not configured
- **WHEN** the API answers 503
- **THEN** the page says that the answer model is not configured, which is different from the refusal message

#### Scenario: Pending request
- **WHEN** a question has been sent and no response has arrived
- **THEN** the page shows that it is working and the send control is disabled

### Requirement: Not legal advice notice
Every state of the page SHALL show a notice that the content is not legal advice, that the corpus is a demo corpus of German federal law, and the `stand` of the last answer when there is one, without needing a scroll on a normal screen.

#### Scenario: First visit
- **WHEN** the page is opened and no question has been asked
- **THEN** the notice is visible

### Requirement: Question limits
The page SHALL stop a question longer than the API's maximum length from being sent and SHALL show how many characters remain.

#### Scenario: Too long
- **WHEN** the text is longer than the maximum
- **THEN** it is not sent and the page says so

### Requirement: Accessible
The page SHALL be usable with the keyboard alone and with a screen reader: the question field SHALL have a label, results and status changes SHALL be announced, focus SHALL move to the result, focus SHALL be visible, text contrast SHALL be at least 4.5 to 1, and answers and quotes SHALL be marked as German.

#### Scenario: Keyboard use
- **WHEN** a person types a question and submits it using only the keyboard
- **THEN** the result is announced and focus is on the result heading

### Requirement: No tracking and no third-party requests
The page SHALL NOT use analytics, cookies, third-party fonts or scripts, and SHALL NOT make requests to any other address than its own origin.

#### Scenario: Network inspection
- **WHEN** the page is loaded and a question is sent
- **THEN** every request goes to the origin of the API

### Requirement: Protections before non-local use
The API SHALL, before the page is documented as usable on a non-local address, limit requests per client, cap model calls per day, time out slow requests, limit the size of request bodies and send a content security policy that allows only its own origin, and the documentation SHALL state that the page is meant for local use until then.

#### Scenario: Rate limit
- **WHEN** one client exceeds the allowed request rate
- **THEN** the API answers 429 and makes no model call

#### Scenario: Daily cap
- **WHEN** the daily number of model calls is reached
- **THEN** further questions get an error that the daily limit is reached and make no model call

#### Scenario: Default address
- **WHEN** the API is started with default settings
- **THEN** it listens on the loopback address only
