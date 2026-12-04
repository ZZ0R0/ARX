# ATT&CK taxonomy and evidence

## Learning objectives
Distinguish tactics, techniques, subtechniques and evidence of an observed behavior. Understand why a reference library is different from a procedure or training syllabus.

## Taxonomy
A tactic describes a broad objective of an adversary; a technique describes a type of behavior associated with one or more objectives. Subtechniques refine that description. Platform tags indicate where the reference is relevant, not that every machine with that platform exhibits the behavior. ATT&CK is a knowledge base, not an ordered checklist of steps for every assessment.

STIX represents objects with stable identifiers and revision information. A revised object can be revoked or deprecated. A local importer should not resurrect an older active version when a newer revision marks the same object inactive. Revisions and source digests make a reference review reproducible.

## Worked example
A synthetic assessment documents an inventory observation. The related course mentions an ATT&CK technique as an editorial reference. Neither the existence of the course nor the reference ID proves the technique occurred. A separate evidence-backed record is needed for an observation of behavior.

## In ARX
Import the Enterprise STIX reference bundle from MITRE. Search the local reference library by ID, tactic or platform. If a course links a reference, open the reference and inspect its revision. Keep active reference count separate from the number of rules that actually use a reference and the number of independently recorded observations.

## Review questions
1. Is a tactic a mandatory step in a linear process?
2. Does a reference link prove behavior occurred?
3. Why exclude revoked or deprecated current objects from the active index?

## Answers
1. No. It describes an objective.
2. No. It is an editorial association.
3. The active index should represent current reference semantics, not silently revive obsolete entries.

## Source
https://attack.mitre.org/resources/attack-data-and-tools/

