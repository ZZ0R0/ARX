# Review application configuration evidence

## Principle

An HTTP listener, reverse proxy and application can belong to distinct configuration layers. A configuration value cannot be attributed to an application solely because both occur on one host.

## Why ARX suggests this review

An application and a configuration observation coexist on a machine exposing HTTP. Their relationship remains to be documented.

## Review procedure

1. Identify the configuration layer from recorded documentation.
2. Compare the setting to the intended baseline and record the affected resource.
3. Preserve the distinction between an observed setting and its demonstrated impact.

## Interpretation

- Co-location does not establish a dependency.
- A proxy header is not proof of backend configuration.

## Record in ARX

- Configuration ownership
- Baseline and observed difference
- Provenance and affected component

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc9110
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

## Practical policy comparison in ARX

Separate proxy, application and deployment-layer policy. Do not compare a response header directly to a backend configuration parameter without evidence that they represent the same control.

Select the existing configuration review, then open Compare approved policy and observed settings. Prepare two minimal extracts from independently reviewed documents, not raw configuration files. Each line contains a stable setting identifier, a tab, and its non-sensitive value. Record the approved baseline revision and the observation source and timestamp. Confirm that the units, configuration layer and scope are comparable.

```text
logging.level	info
retention.days	30
```

The comparator distinguishes equal strings, different strings, settings missing from the observation and settings outside the baseline. A missing setting does not establish a disabled control. Different strings can represent equivalent values in different units; equal strings may still be stale. Review differences against effective configuration and owner policy before drawing conclusions. Copy the summary, which omits setting values, only after reviewing its identifiers and sources. Never include secrets.

## Web configuration and response policy

Separate application configuration from proxy and ingress settings. A policy might require a documented ownership record, a set of approved logging categories, or a range for request-log retention. The presence of a response header is evidence about that response, not proof of how every route is configured. A control on the application layer should not be evaluated using a proxy-layer observation unless their relationship is independently documented. Compare like-for-like units and scope; a missing declaration is unresolved, not a confirmed missing security control.

In the investigation inspector, open Evaluate approved policy controls. Load an owner-approved JSON policy and a reviewed TSV of declared settings, confirm the comparable scope, units and sources, and review each result. The five operators cover presence, exact strings, approved values, inclusive integer intervals and required list members. Unknown or invalid values stay unresolved. Keep the two original files; ARX attaches a summary with both SHA-256 digests and omits the input values. This is a documentary comparison, not a compliance certificate or an automatic vulnerability verdict.

## Owner-approved response policy review

Compare a separately approved policy against a single transaction or a bounded set of comparable captured responses. The normalized review accepts up to 20 redacted header blocks, each with a separate digest, and up to 32 controls. Confirm the request scheme, authority, method, path, intermediary and capture time before considering the policy applicable. Redaction must preserve the policy headers.

| Normalized evidence | Interpretation boundary |
|---|---|
| HTTP status | One transaction, not authorization across resources |
| HSTS max-age and includeSubDomains | Literal declaration; application depends on secure transport and client state |
| X-Content-Type-Options | Supported literal nosniff token only |
| Referrer-Policy | One recognized token; fallback lists not interpreted |
| CSP / CSP-Report-Only | Header presence only, never directive strength |
| Cache-Control | Selected unqualified directives and decimal max-age; not measured cache behavior |

A duplicated or unsupported field does not provide a reliable normalized value. Missing value keys stay unresolved. Explicit presence keys mean presence in the supplied block only. A separate policy may require a particular declared value or range; ARX ships no recommended baseline. For example, an invented policy accepting a duration of 60–120 seconds yields a different result for a declaration of 30 seconds, but does not establish a security weakness. A review summary includes scope, control identifiers, states and original source hashes, not raw header values. No requests are issued and no outcome is automatically changed.
