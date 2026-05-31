import WebSocket from "ws";

const url = "ws://154.48.239.17:8080/";

const ws = new WebSocket(url);

ws.on("open", () => {
    console.log("✅ Connected");

    const payload = {
        type: "chat",
        messages: [
            {
                role: "user",
                content: "hello"
            }
        ]
    };

    console.log("📤 Sending:", payload);

    ws.send(JSON.stringify(payload));
});

ws.on("message", (data) => {
    console.log("📩 Received:", data.toString());
});

ws.on("error", (err) => {
    console.error("❌ Error:", err);
});

ws.on("close", () => {
    console.log("🔌 Connection closed");
});