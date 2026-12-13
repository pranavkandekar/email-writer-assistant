
console.log("🔥 MY EMAIL WRITER EXTENSION IS RUNNING!");

document.body.style.border = "5px solid red";

function createAiButton(){
    const button = document.createElement('div');
    button.className = 'T-I J-J5-Ji aoO v7 T-I-atl L3';
    button.style.marginRight = '8px';
    button.innerHTML = 'AI-Reply';
    button.setAttribute('role', 'button');
    button.setAttribute('data-tooltip', 'Generate AI Reply');
    return button;
}

function getEmailContent(){
    const selectors = [
        '.h7',
        '.a3s.aiL',
        '.gmail_quote',
        '[role="presentation"]'
    ];

    for(const selector of selectors){
        const content = document.querySelector(selector);
        if(content){
            return content.innerText.trim();
        }
    }

    return '';
}

function findComposeToolbar(){
    const selectors = [
        '.btC',
        '.aDH',
        '[role="dialog"]',
        '.gU.Up'
    ];

    for(const selector of selectors){
        const toolbar = document.querySelector(selector);
        if(toolbar){
            return toolbar;
        }
    }

    return null;
}

function injectButton(){

    const existingButton = document.querySelector('.ai-reply-button');
    if(existingButton) existingButton.remove();

    const toolbar = findComposeToolbar();
    if(!toolbar){
        console.log("Toolbar Not Found");
        return;
    }

    console.log("Toolbar Found, Creating AI Button");
    const button = createAiButton();
    button.classList.add('ai-reply-button');

    button.addEventListener('click', async () => {
        try{
            button.innerHTML = 'Generating...';
            button.disabled = true;

            const emailContent = getEmailContent();

            // Send request to background.js
            const result = await chrome.runtime.sendMessage({
                action: "generateEmail",
                data: {
                    emailContent: emailContent,
                    tone: "professional"
                }
            });

            if(!result || !result.success){
                throw new Error(result?.error || 'API request failed');
            }

            const generatedReply = result.data;

            const composeBox = document.querySelector('[role="textbox"][g_editable="true"]');

            if(composeBox){
                composeBox.focus();
                document.execCommand('insertText', false, generatedReply);
            }
            else{
                console.error("Compose box not found");
            }
        }catch(error){
            console.error(error);
            alert("Failed to generate AI reply");
        
        }finally{
            button.innerHTML = 'AI Reply';
            button.disabled = false;
        }

    });

    toolbar.insertBefore(button, toolbar.firstChild);

}

const observer = new MutationObserver((mutations) => {
    for(const mutation of mutations){
        const addedNodes = Array.from(mutation.addedNodes);

        const hasComposeElement = addedNodes.some(node =>
            node.nodeType === Node.ELEMENT_NODE &&
            (
                node.matches('.aDH, .btC, [role="dialog"]') ||
                node.querySelector('.aDH, .btC, [role="dialog"]')
            )
        );

        if(hasComposeElement){
            console.log("Compose element detected!");
            setTimeout(injectButton,500);
        }    
    }
});

observer.observe(document.body, {
    childList:true,
    subtree:true
});
