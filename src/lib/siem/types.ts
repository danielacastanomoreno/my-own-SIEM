//  Event severity
export const SEVERITIES = ["critical", "high", "medium", "low", "info"] as const;

export type Severity = (typeof SEVERITIES)[number];

export const EVENT_TYPES_IDS = ["UNAUTHORIZED_ACCESS_ATTEMPT",
    "DATA_FILTRATION_SPIKE",
    "DATA_EXFILTRATION_SPIKE",
    "ARP_SPOOF_SUSPECTED",
    "NEW_LAN_DEVICE",
    "NORMAL_FLOW"] as const;

export type EventType = (typeof EVENT_TYPES_IDS)[number];

export interface SIEMEvent {
    readonly id: string;
    readonly timestamp: string;
    readonly type: EventType;
    readonly severity: Severity;
    readonly title: string;
    readonly summary: string;
    readonly source: {readonly ip: string; readonly mac: string | null; readonly port: number | null};
    readonly target: {
        readonly ip: string;
        readonly domain: string | null;
        readonly port: number | null;
        readonly protocol: string;
    };
    readonly metrics: {
        readonly bytes_out: number;
        readonly bytes_in: number;
        readonly window_seconds: number;
    };
    readonly forensics: {
      readonly evidence_hash_sha256: string;
      readonly capture_ref: string
    };
};

interface EventTypeDescription {
    readonly title: string;
    readonly label: string;
};

/* Exhaustive condition: adding an EvenType without an entry here fails to compile */
export const EVENT_METADATA: Record<EventType, EventTypeDescription> = {
    UNAUTHORIZED_ACCESS_ATTEMPT: {title: "UNAUTHORIZED_ACCESS", label: "Acceso No Autorizado"},
    DATA_FILTRATION_SPIKE: {title: "DATA_FILTRATION", label: "Filtración de Datos"},
    DATA_EXFILTRATION_SPIKE: {title: "DATA_EXFILTRATION", label: "Exfiltración de Datos"},
    ARP_SPOOF_SUSPECTED: {title: "ARP_SPOOFING", label: "Suplantación ARP"},
    NEW_LAN_DEVICE: {title: "UNKNOWN_DEVICE", label: "Dispositivo Desconocido Conectado a la Red"},
    NORMAL_FLOW: {title: "NORMAL_TRAFFIC", label: "Tráfico de Red Normal"}
};

export const SEVERITY_LABEL: Record<Severity, string> = {
    critical: "Crítica",
    high: "Alta",
    medium: "Media",
    low: "Baja",
    info: "Información"
};

/* Minimal runtime guard for untrusted payloads (WebSocket / REST) */
export function isSIEMEvent(v: unknown): v is SIEMEvent {
    if (typeof v !== "object" ||v === null) {
        return false;
    }
    const event = v as Record<string, unknown>;
    return (
        typeof event.id === "string" &&
        typeof event.timestamp === "string" &&
        EVENT_TYPES_IDS.includes(event.type as EventType) &&
        SEVERITIES.includes(event.severity as Severity) &&
        typeof event.source === "object" &&
        typeof event.target === "object" &&
        typeof event.metrics === "object" &&
        typeof event.forensics === "object"
    );
}

export function isAlert(event: SIEMEvent): boolean {
    return event.type !== "NORMAL_FLOW";
}

export function formatBytes(n: number): string {
    if (n < 1024) {
        return `${n} B`;
    }
    if (n < 1024 ** 2) {
        return `${(n/1024).toFixed(1)} KB`;
    }
    if (n < 1024 ** 3) {
        return `${(n/1024 ** 2).toFixed(1)} MB`;
    }

    return `${(n/1024 ** 3).toFixed(1)} GB`;
}