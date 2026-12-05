# Tool transcript provenance and status markers

## Evidence model

A console transcript is a record of what a tool printed, not an independent record of a system's behavior. Status prefixes are presentation conventions. A positive marker does not establish access, impact or a confirmed finding. A negative marker does not establish that a control works. Tool versions, output buffering, repeated lines, terminal escape sequences and incomplete captures can affect the record.

## Review in ARX

1. Prepare a separate plain UTF-8 excerpt from the already collected transcript. Remove credentials, tokens, private data, sensitive commands and target-specific confidential material before opening it. Keep the approved original independently according to the mission policy.
2. In Library > Imported reports (or the investigation's existing report attachment flow), choose Metasploit — redacted transcript. ARX accepts only literal leading status markers in a bounded text file. Unmarked lines are not imported.
3. Review the preview and select the line references relevant to the documentary conclusion. The marker category is literal, not a success or failure determination.
4. Provide a non-sensitive context: provenance, collection window, tool version when independently known, and limitations. The evidence stores the selected line numbers, marker categories, review context and digest of the supplied redacted file. Message bodies are omitted. The digest does not establish authorship or verify the tool's statements.
5. Keep any independently verified conclusions separate. Do not equate transcript counts with findings or completed investigations.

## Worked example

A synthetic transcript includes an information marker, a positive marker and a warning marker. The reviewed excerpt does not contain evidence establishing an access decision. The appropriate conclusion is that three status messages were recorded, with the underlying claims unresolved. A second independent record can be attached separately if it documents a specific claim.

## Scope and limits

No module execution, module selection, command construction, parsing of credentials, target association, session acquisition, or automatic finding. The parser is deliberately limited to plain marked lines, not every console format. Evidence storage is not encrypted. Never store secrets in review context.
