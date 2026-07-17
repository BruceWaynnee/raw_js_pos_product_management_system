    // POS/Shopping Cart Custom Script

// load all available products from database.js 
let products = JSON.parse(localStorage.getItem("products")) || defaultProducts,
    cart     = [];

// for now it's fixed, later build a custom exchange rate setting in admin dashboard :)
const EXCHANGE_RATE = 4100;
    
// pre-declare select or get all elements
const cartList      = document.getElementById("cartList"),
      cartCount     = document.getElementById("cartCount"),
      subtotalPrice = document.getElementById("subtotalPrice"),
      totalPrice    = document.getElementById("totalPrice"),
      totalKHR      = document.getElementById("totalKHR"),
      customerPay   = document.getElementById("customerPay"),
      changeMoney   = document.getElementById("changeMoney"),
      changeKHR     = document.getElementById("changeKHR"),
      btnCancel     = document.getElementById("btnCancel"),
      btnPay        = document.getElementById("btnPay");

/**
 * A feature method to get or load all product records from local storage, 
 * look and create each card element and bind data into the html to display 
 * product as a card for pos mode.
 * @returns void
 */
function showProducts(){
    let productList = document.getElementById("productList");

    productList.innerHTML = "";
    products.forEach(( product, index ) => {
        productList.innerHTML += `
            <article class="product-card" onclick="addToCart(${index})">
                <div class="product-image">
                    <img src="${product.image || 'https://via.placeholder.com/150'}" alt="${product.name}">
                </div>
                <div class="product-info">
                    <div class="category-label">${product.category}</div>
                    <div class="product-title">${product.name}</div>
                    <div class="product-price">$${product.price}</div>
                </div>
            </article>
        `;
    });
}

/**
 * A feature function that add selected product into shopping cart on click, 
 * increment quantity value on duplicate product item selected.
 * @param [number] index
 * @returns void
 */
function addToCart(index){
    let selectedProduct = products[index],
        existingProduct = cart.find( item => item.name === selectedProduct.name );
    
    if( existingProduct ){
        existingProduct.qty++;
    } else {
        cart.push({
            ...selectedProduct,
            qty: 1
        });
    }

    displayCart();
}

/**
 * A feature function to real time update cart items, and display/list all cart items.
 * @returns void
 */
function displayCart(){
    cartList.innerHTML = "";

    // validate empty cart item
    if( cart.length === 0 ){
        cartList.innerHTML = `<div class="text-center text-muted mt-5">No items in cart.</div>`;
        updateSummary();
        return;
    }

    cart.forEach(( item, index ) => {
        cartList.innerHTML += `
            <div class="cart-item">
                <img class="cart-thumb" src="${item.image}">
                <div>
                    <div class="cart-name">${item.name}</div>
                    <div class="cart-price">$${item.price} each</div>
                    <div class="qty-control">
                        <button class="qty-btn" onclick="decreaseQty(${index})">-</button>
                        <span class="qty-value">${item.qty}</span>
                        <button class="qty-btn" onclick="increaseQty(${index})">+</button>
                    </div>
                </div>
                <div>
                    <div class="item-total">$${(item.price * item.qty).toFixed(2)}</div>
                    <button class="remove-btn" onclick="removeItem(${index})">Remove</button>
                </div>
            </div>
        `;
    });

    updateSummary();
}

/**
 * A feature method to calculate total amount 
 * and change on customer pay element change event deteched.
 * @returns void
 */
function onCustomerPayChangedCalculateAmount(){
    customerPay.addEventListener("input", () => {
        let total = 0;

        // get latest total from cart
        cart.forEach( item => {
            total += item.price * item.qty;
        });
    
        // calculate received amount with total amount
        let received = Number(customerPay.value);
        let change   = received - total;
        if( change < 0 ){
            change = 0;
        }
    
        changeMoney.innerHTML = "$" + change.toFixed(2);
        changeKHR.innerHTML   = (change * EXCHANGE_RATE).toLocaleString() + " ៛";
    });
}

/**
 * ######################
 *   Helper  Functions
 * ######################
 */
    /**
     * A helper feature function that update item 
     * sub total, total and cart item counter.
     * @returns void
     */
    function updateSummary(){
        let total      = 0,
            totalItems = 0;

        cart.forEach( item => {
            total      += item.price * item.qty;
            totalItems += item.qty;
        });

        // real time update data into elements
        cartCount.innerHTML     = totalItems + " items";
        subtotalPrice.innerHTML = "$" + total.toFixed(2);
        totalPrice.innerHTML    = "$" + total.toFixed(2);
        totalKHR.innerHTML      = ( total * EXCHANGE_RATE ).toLocaleString() + " ៛";
    }

    /**
     * A helper feature function that get current/latest cart items total amount.
     * @returns [number]
     */
    function getCartTotal(){
        let total = 0;
        cart.forEach( item => {
            total += item.price * item.qty;
        });

        return total;
    }

    /**
     * A helper feature function to generate a temporary printable 
     * receipt based on given total and received amount pass as parameters.
     * @param [number] totalAmount
     * @param [number] receivedAmount
     * 
     * @returns void
     */
    function printReceipt(totalAmount, receivedAmount){
        let change       = receivedAmount - totalAmount,
            receiptItems = "";

        // create element that bind all order product items
        cart.forEach(item => {
            receiptItems += `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.qty}</td>
                    <td>$${(item.price * item.qty).toFixed(2)}</td>
                </tr>
            `;
        });

        // mimick of createing receipt layout to use for print review
        let receiptWindow = window.open( "", "_blank", "width=420,height=650" );
        receiptWindow.document.write(`
            <html>
            <head>
                <title>Moon POS Receipt</title>
                // custom stylesheet
                <style>
                    body {
                        font-family: Arial;
                        padding: 20px;
                        font-size: 14px;
                    }
                    h2 {
                        text-align: center;
                        margin-bottom: 5px;
                    }
                    table {
                        width: 100%;
                        margin-top: 15px;
                        border-collapse: collapse;
                    }
                    td {
                        padding: 5px;
                        border-bottom: 1px dashed #ccc;
                    }
                    .right { text-align :right; }
                    hr { margin: 15px 0; }
                </style>
            </head>
            // receipt prview page layout
            <body>
                <h2>Moon Watch Store</h2>
                <center>Mooon Store Receipt</center><hr>
                <p>Date : ${new Date().toLocaleString()}</p>
                <table>
                    ${receiptItems}
                </table><hr>
                <p>Total : <strong>$${totalAmount.toFixed(2)}</strong></p>
                <p>Total (KHR) : ${(totalAmount * EXCHANGE_RATE).toLocaleString()} ៛</p>
                <p>Received : $${receivedAmount.toFixed(2)}</p>
                <p>Change : $${change.toFixed(2)}</p>
                <p>Change (KHR) : ${(change * EXCHANGE_RATE).toLocaleString()} ៛</p><hr>
                <center>
                    Thank You For Shopping With Us!<br>
                    Please Come Again ^_^
                </center>
            </body>
            </html>
        `);

        receiptWindow.document.close();
        receiptWindow.focus();
        receiptWindow.print();
        receiptWindow.close();

        resetPosValue();
        displayCart();
    }

    /**
     * A feature function to reset POS value to it's default.
     * @returns void
     */
    function resetPosValue(){
        cart                  = [];
        customerPay.value     = "";
        changeMoney.innerHTML = "$0.00";
        changeKHR.innerHTML   = "0 ៛";
    }

/**
 * ############################################
 *   Increase and Decrease Feature Functions
 * ############################################
 */
    /**
     * Increase product quantity in shopping cart.
     * @param [number] index
     * @returns void
     */
    function increaseQty(index){
        cart[index].qty++;

        displayCart();
    }
    /**
     * Decrease product quantity in shopping cart 
     * and it's remove item if quantity becomes 0.
     * @param [number] index
     * @returns void
     */
    function decreaseQty(index){
        cart[index].qty > 1 ? cart[index].qty-- : cart.splice( index, 1 );

        displayCart();
    }

/**
 * ########################################################
 *   Cancel and Making Payment Buttons Feature Functions
 * ########################################################
 */
    /**
     * On cancel button click, display 
     * alert message before cancel the process.
     * @returns void
     */
    function posCancelButtonFeature(){
        btnCancel.addEventListener("click", () => {
            // nothing to cancel if total items = 0 :)
            if( cart.length === 0){ return; }

            // on total items >= 1
            if( confirm("Cancel this order?") ){
                resetPosValue();
                displayCart();
            }
        });
    }

/**
 * On pay now button click, validate cusotmer payment, mimick 
 * the print receipt feature(develop later in the future) and end the process.
 * @returns void
 */
function posPayButtonFeature(){
    btnPay.addEventListener("click", () => {
        let total    = getCartTotal(),
            received = Number(customerPay.value);

        // validate empty cart
        if( cart.length === 0 ){ return alert("Please add product into shopping cart before checkout!"); }

        // validate payment
        if( received <= 0 ){
            alert("Please enter customer payment before process to checkout!");
            customerPay.focus();
            return;
        }

        // validate insufficient payment
        if( received < total ){
            alert("Customer payment is insufficient, please re-enter valid amount to continue!");
            customerPay.focus();
            return;
        }

        printReceipt( total, received );
    });
}

// activate or call the function
showProducts();
onCustomerPayChangedCalculateAmount();
posCancelButtonFeature();
posPayButtonFeature();
