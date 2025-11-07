(function() {
  const scriptTag = document.currentScript;
  const chatbotId = scriptTag.getAttribute("data-chatbot-id");
  const baseUrl = scriptTag.getAttribute("data-server");

  const iframe = document.createElement("iframe");
  iframe.src = `${baseUrl}/chatbot.html?chatbot_id=${chatbotId}`;
  iframe.style.position = "fixed";
  iframe.style.bottom = "20px";
  iframe.style.right = "20px";
  iframe.style.width = "380px";
  iframe.style.height = "500px";
  iframe.style.border = "none";
  iframe.style.zIndex = "9999";
  iframe.style.borderRadius = "12px";
  iframe.style.boxShadow = "0 0 10px rgba(0,0,0,0.3)";

  document.body.appendChild(iframe);
})();
