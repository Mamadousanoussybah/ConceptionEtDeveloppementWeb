let usersStatus = {}; 

function handleIncomingMessage(message) {
    let mon_div_date = document.createElement("span");

    mon_div_date.className = "madate";
    const formattedDate = new Date(message.Date).toLocaleString();
    mon_div_date.innerHTML = `<strong>${formattedDate}</strong>`;
    const userName = message.From;
    const messageText = `[${mon_div_date.innerHTML}] (${userName}) ${message.Text}`;

    const messagesContainer = document.getElementById("messages-container");
    const messageElement = document.createElement("div");
    messageElement.innerHTML = messageText;
    messageElement.className = "madate";
    messagesContainer.appendChild(messageElement);

    const now = new Date();
    const messageDate = new Date(message.Date);
    const timeDiff = (now - messageDate) / 1000 / 60; 


    let userStatus = 'Déconnecté';
    if (timeDiff < 5) {
        userStatus = 'Connecté';
    } else if (timeDiff <= 720) { 
        userStatus = `Il y a ${Math.floor(timeDiff)} minutes`;
    }

    usersStatus[userName] = { status: userStatus, lastMessageDate: message.Date };

    updateStatusPanel();
}

function updateStatusPanel() {
    const statusList = document.getElementById("user-status-list");
    statusList.innerHTML = ''; 

    for (let userName in usersStatus) {
        const userStatus = usersStatus[userName];
        const listItem = document.createElement("div");
        listItem.classList.add('user-status');
        
        listItem.textContent = `${userName}: ${userStatus.status}`;
        statusList.appendChild(listItem);
    }
}


fetch("http://kevin-chapron.fr:8080/login", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({ Code: "BAHM02080500" })
})
.then(response => response.json())
.then(data => {

    document.getElementById("user-name").textContent = data.Name;

    
    fetch("http://kevin-chapron.fr:8080/messages", {
        method: "GET",
        headers: {
            "Authorization": "Basic " + data.Token
        }
    })
    .then(response => response.json())
    .then(messages => {
    
        messages.forEach(message => {
            console.log(message);
            handleIncomingMessage(message); 
        });

        
        const ws = new WebSocket("ws://kevin-chapron.fr:8080/ws");

        
        ws.onopen = () => {
            console.log("WebSocket connecté.");
            console.log(data.Token);
            ws.send(JSON.stringify({ "auth": data.Token }));
        };
        console.log(data.Token);
        
        ws.onmessage = (event) => {
            const message = JSON.parse(event.data);
            console.log("je suis bien la");
            handleIncomingMessage(message); 
            
            document.getElementById("monform").addEventListener("submit", function(e){
                e.preventDefault();    
                document.getElementById("send-button").addEventListener("click", () => {
                   
                    let input = document.getElementById("message-input");   

                    if(input.value !== ""){
                        ws.send(JSON.stringify({ "message": input.value}));
                    }
                    console.log("hello world");
                    input.value = ""; 
                }); 
            });
             
        };

        ws.onclose = ()=> {
            console.log("hi je suis ferme ");
        }

        // 7. Envoyer des messages
    });
});
