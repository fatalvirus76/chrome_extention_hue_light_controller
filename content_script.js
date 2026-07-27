// content_script.js
const browser = this.browser || this.chrome;
const SIDEBAR_ID = 'multi-ai-sidebar-iframe';
const PAGE_BODY_CLASS = 'multi-ai-sidebar-open';

// Funktion för att skapa sidofältet
function createSidebar() {
    if (document.getElementById(SIDEBAR_ID)) {
        return; // Finns redan
    }

    const iframe = document.createElement('iframe');
    iframe.id = SIDEBAR_ID;
    // Lägg till en parameter för att veta att den körs som sidofält
    iframe.src = browser.runtime.getURL('popup.html?is_sidebar=true');
    
    // Stilar för iframe
    iframe.style.position = 'fixed';
    iframe.style.top = '0';
    iframe.style.left = '0';
    iframe.style.width = '700px'; // Samma bredd som popup
    iframe.style.height = '100vh';
    iframe.style.border = 'none';
    iframe.style.zIndex = '2147483647'; // Högsta z-index
    iframe.style.boxShadow = '0 0 15px rgba(0,0,0,0.3)';
    iframe.style.transition = 'transform 0.3s ease-in-out';
    iframe.style.transform = 'translateX(0)';
    
    document.documentElement.appendChild(iframe);

    // Justera sidans innehåll
    document.documentElement.style.transition = 'margin-left 0.3s ease-in-out';
    document.documentElement.style.marginLeft = '700px';
}

// Funktion för att ta bort sidofältet
function removeSidebar() {
    const iframe = document.getElementById(SIDEBAR_ID);
    if (iframe) {
        // Ta bort med en transition
        iframe.style.transform = 'translateX(-100%)';
        setTimeout(() => {
            iframe.remove();
        }, 300);
    }
    document.documentElement.style.marginLeft = '0';
}

// Lyssna efter meddelanden från popup eller bakgrundsskript
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
    // Behåll gammal funktionalitet
    if (request.action === "getText") {
        const textContent = document.body.innerText || '';
        const cleanedText = textContent.replace(/(\r\n|\n|\r){3,}/g, "\n\n").trim();
        sendResponse({ text: cleanedText });
        return true; 
    }
    
    // Hantera sidofältets status
    if (request.action === "setSidebarState") {
        if (request.visible) {
            createSidebar();
        } else {
            removeSidebar();
        }
        sendResponse({ status: "ok" });
        return true;
    }
});

