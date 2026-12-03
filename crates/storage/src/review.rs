//! Initial deterministic data-completeness and documentation review projection.
use arx_contracts::{Host, Observation, ReviewItem, Service};

pub(crate) fn derive(
    hosts: &[Host],
    services: &[Service],
    observations: &[Observation],
) -> Vec<ReviewItem> {
    let mut result = Vec::new();
    for h in hosts {
        let mut push = |key: &str, title: &str, reason: &str, reference: &str| {
            result.push(ReviewItem {
                id: format!("{}:{key}", h.id),
                host_id: h.id,
                title: title.to_owned(),
                reason: reason.to_owned(),
                reference: reference.to_owned(),
            });
        };
        if h.os.trim().is_empty() {
            push(
                "os",
                "Document operating system",
                "No operating system is recorded; add verified system metadata when available.",
                "ARX inventory / host metadata",
            );
        }
        if !services.iter().any(|s| s.host_id == h.id) {
            push(
                "services",
                "Review service inventory",
                "No service observations are recorded. Add authorized inventory results manually or import a saved XML file.",
                "Nmap XML reference: https://nmap.org/book/output-formats-xml-output.html",
            );
        }
        if !observations.iter().any(|o| o.host_id == h.id) {
            push(
                "notes",
                "Record assessment observations",
                "This host has no manually recorded observations. Document evidence and uncertainties separately.",
                "ARX observations",
            );
        }
        for s in services
            .iter()
            .filter(|s| s.host_id == h.id && s.state == "open")
        {
            if s.name.trim().is_empty()
                || s.product.trim().is_empty()
                || s.version.trim().is_empty()
            {
                push(
                    &format!("metadata:{}:{}", s.transport, s.port),
                    &format!("Review {}/{} service metadata", s.port, s.transport),
                    "The latest service observation is missing a protocol, product or version. Do not treat a port number alone as proof of a protocol or vulnerability.",
                    "Nmap service and version detection documentation",
                );
            }
        }
    }
    result
}
