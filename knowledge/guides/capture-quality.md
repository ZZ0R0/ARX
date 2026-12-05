# Packet capture evidence: framing, timing and truncation

A capture is an observation at one collection point, with a specific time base, filter, interface and capture configuration. It is not a complete record of everything that happened on a network. Before interpreting traffic, verify what the file can actually support.

## File formats

Classic PCAP starts with a global header identifying byte order, timestamp resolution, snapshot length and link-layer type. Individual packet records declare a timestamp, captured length and original length. A captured length smaller than the original length indicates that the stored record does not contain all bytes of the declared packet.

PCAPNG organizes data into sections and blocks. Each section can have a different byte order and its own interface numbering. An Enhanced Packet Block identifies its interface and provides two timestamp words. A Simple Packet Block refers to the first interface and does not provide a timestamp. Interface identifiers must never be treated as globally unique across sections.

## Evidence quality

- A malformed record or incomplete block can make the rest of the capture uninterpretable. Preserve the original and request a new export rather than silently repairing it.
- Capture truncation does not establish network packet loss. It means bytes were not retained in the recorded packet. Packet loss may also occur before capture, at the capture device, or during delivery to the file.
- A timestamp regression is a change in ordering in the file, not proof of clock manipulation. Capture buffering, clock adjustments and merged observations can change ordering.
- Interfaces can use different timestamp resolutions and offsets. Do not compare raw ticks across interfaces or sections.
- The link-layer type is an identifier, not a proof of valid encapsulated packet contents.

## Worked example

A fictional capture has three enhanced packet records on one interface. The first declares 60 captured bytes and 60 original bytes; the second declares 64 captured bytes and 120 original bytes; the third has an earlier timestamp than the second. The defensible conclusion is that one record is truncated and one adjacent timestamp transition is reversed. Neither observation establishes packet loss, compromised hosts or unauthorized traffic.

## Review procedure

Record authorization, collection point, capture time, declared filters, interface and source-file digest. Use ARX's capture structure review before reading packet content in a separately authorized analysis tool. Examine recognized records and other-block count, then retain only the structural summary and relevant limitations. ARX does not interpret PCAPNG options, obsolete packet blocks, packet payloads or addresses. This is not a complete format validator or protocol analyzer.

## References

- https://www.tcpdump.org/pcap.html
- https://www.wireshark.org/docs/
