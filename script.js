const RPC_URL =
  "https://api.mainnet-beta.solana.com";

const walletInput =
  document.getElementById("wallet");

const checkBtn =
  document.getElementById("checkBtn");

const statusBox =
  document.getElementById("status");

const errorBox =
  document.getElementById("error");

const dashboard =
  document.getElementById("dashboard");


async function rpcRequest(method, params) {

  const response = await fetch(RPC_URL, {

    method: "POST",

    headers: {
      "Content-Type": "application/json"
    },

    body: JSON.stringify({

      jsonrpc: "2.0",

      id: 1,

      method: method,

      params: params

    })

  });


  const data = await response.json();


  if (data.error) {
    throw new Error(
      data.error.message
    );
  }


  return data.result;
}


async function checkWallet() {

  const wallet =
    walletInput.value.trim();


  errorBox.textContent = "";

  dashboard.classList.add("hidden");


  if (!wallet) {

    errorBox.textContent =
      "Please enter a Solana wallet address.";

    return;
  }


  statusBox.textContent =
    "Loading blockchain data...";


  try {

    /*
     * SOL BALANCE
     */

    const balanceResult =
      await rpcRequest(
        "getBalance",
        [
          wallet,
          {
            commitment: "finalized"
          }
        ]
      );


    const solBalance =
      balanceResult.value / 1000000000;


    document.getElementById(
      "solBalance"
    ).textContent =
      solBalance.toLocaleString(
        undefined,
        {
          maximumFractionDigits: 9
        }
      ) + " SOL";


    /*
     * SPL TOKEN ACCOUNTS
     */

    const tokenResult =
      await rpcRequest(
        "getTokenAccountsByOwner",
        [
          wallet,

          {
            programId:
              "TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
          },

          {
            encoding: "jsonParsed",

            commitment: "finalized"
          }
        ]
      );


    const tokens =
      tokenResult.value || [];


    document.getElementById(
      "tokenCount"
    ).textContent =
      tokens.length;


    const tokenTable =
      document.getElementById(
        "tokenTable"
      );


    tokenTable.innerHTML = "";


    if (tokens.length === 0) {

      tokenTable.innerHTML = `
        <tr>
          <td colspan="2">
            No SPL token accounts found.
          </td>
        </tr>
      `;

    } else {

      tokens.forEach(
        (tokenAccount) => {

          const info =
            tokenAccount.account
              .data
              .parsed
              .info;


          const mint =
            info.mint;


          const amount =
            info.tokenAmount
              .uiAmountString;


          const row =
            document.createElement("tr");


          row.innerHTML = `

            <td>

              <a
                href="https://explorer.solana.com/address/${mint}"
                target="_blank"
                rel="noopener">

                ${shorten(mint)}

              </a>

            </td>

            <td>
              ${amount}
            </td>

          `;


          tokenTable.appendChild(row);

        }
      );

    }


    /*
     * RECENT TRANSACTIONS
     */

    const transactionResult =
      await rpcRequest(
        "getSignaturesForAddress",
        [
          wallet,
          {
            limit: 20
          }
        ]
      );


    document.getElementById(
      "txCount"
    ).textContent =
      transactionResult.length;


    const txTable =
      document.getElementById(
        "txTable"
      );


    txTable.innerHTML = "";


    if (transactionResult.length === 0) {

      txTable.innerHTML = `
        <tr>
          <td colspan="3">
            No transactions found.
          </td>
        </tr>
      `;

    } else {

      transactionResult.forEach(
        (tx) => {

          const row =
            document.createElement("tr");


          const status =
            tx.err
              ? "Failed"
              : "Success";


          row.innerHTML = `

            <td>

              <a
                href="https://explorer.solana.com/tx/${tx.signature}"
                target="_blank"
                rel="noopener">

                ${shorten(tx.signature)}

              </a>

            </td>

            <td>
              ${tx.slot}
            </td>

            <td>
              ${status}
            </td>

          `;


          txTable.appendChild(row);

        }
      );

    }


    /*
     * WALLET INFORMATION
     */

    document.getElementById(
      "walletAddress"
    ).textContent =
      wallet;


    document.getElementById(
      "explorerLink"
    ).href =
      "https://explorer.solana.com/address/" +
      wallet;


    dashboard.classList.remove(
      "hidden"
    );


    statusBox.textContent =
      "Wallet data loaded successfully.";


  } catch (error) {

    statusBox.textContent = "";

    errorBox.textContent =
      "Error: " + error.message;

  }

}


function shorten(text) {

  if (text.length <= 18) {
    return text;
  }


  return (
    text.substring(0, 8) +
    "..." +
    text.substring(text.length - 8)
  );

}


checkBtn.addEventListener(
  "click",
  checkWallet
);


walletInput.addEventListener(
  "keydown",
  (event) => {

    if (event.key === "Enter") {
      checkWallet();
    }

  }
);
