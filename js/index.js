    // Product Management Custom Script

// load all available products from database.js 
let products  = JSON.parse(localStorage.getItem("products")) || defaultProducts,
    editIndex = -1;

// pre-declair select or get all elements
const txtName     = document.getElementById("txtName"),
      txtCategory = document.getElementById("txtCategory"),
      txtCost     = document.getElementById("txtCost"),
      txtPrice    = document.getElementById("txtPrice"),
      txtImage    = document.getElementById("txtImage");
// save and cancel buttons elements
const btnSave   = document.getElementById("btnSave"),
      btnCancel = document.getElementById("btnCancel");
// product table and count elements
const productTable = document.getElementById("productTable"),
      productCount = document.getElementById("productCount");

/**
 * A feature function to display/list all products that load from 
 * the database folder, products.js file and bind into html element 
 * to show real time products.
 * @returns void
 */
function displayProducts(){
    productTable.innerHTML = "";

    products.forEach(( product, index ) => {
        // create data row element
        let row = `
            <tr>
                <td>${ index+1 }</td>
                <td>
                    <img src="${product.image || 'https://via.placeholder.com/60'}" width="60" height="60" style="object-fit:cover" class="rounded">
                </td>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>$${product.cost}</td>
                <td>$${product.price}</td>
                <td>
                    <button class="btn btn-sm btn-warning me-1" onclick="editProduct(${index})">Edit</button>
                    <button class="btn btn-sm btn-danger" onclick="deleteProduct(${index})">Delete</button>
                </td>
            </tr>
        `;
        // bind row element into product lising table
        productTable.innerHTML += row;
    });
    // update real time total products count
    productCount.innerHTML = products.length + " Products";

    // save latest product record to local storage
    localStorage.setItem( "products", JSON.stringify(products) );
}

// group of buttons feature methods that acted as a CRUD action when press, for product management form.

/**
 * Save button event listener method.
 * @returns void
 */
btnSave.addEventListener( "click", () => {
    let product = {
        name     : txtName.value,
        category : txtCategory.value,
        cost     : Number(txtCost.value),
        price    : Number(txtPrice.value),
        image    : txtImage.value
    };

    // validate empty name
    if( product.name === "" ){
        return alert("Please enter watch name");
    }

    if( editIndex === -1 ){ // add new product into object/list
        products.push(product);
    } else { // update existing product
        products[editIndex] = product;
        editIndex = -1;
        btnSave.innerHTML = "Add Product";
    }

    // clear all input fields, and display or re-fresh products listing
    clearForm();
    displayProducts();
});

/**
 * Edit product button event method.
 * @param [string|number] index
 * @returns void
 */
function editProduct(index){
    let product = products[index];

    // put product detail into form field place holder, for edit
    txtName.value     = product.name;
    txtCategory.value = product.category;
    txtCost.value     = product.cost;
    txtPrice.value    = product.price;
    txtImage.value    = product.image;

    editIndex = index;
    btnSave.innerHTML = "Update Product";
}

/**
 * Delete product button event method.
 * @param [string|number] index
 * @returns void
 */
function deleteProduct(index){
    if( confirm("Are you sure you want to delete this product record?" )){
        products.splice( index, 1 );
        displayProducts();
    }
}

/**
 * Cancel product button event listener method.
 * @returns void
 */
btnCancel.addEventListener("click", ()=>{
    clearForm();

    editIndex = -1;
    btnSave.innerHTML = "Add Product";
});

/**
 * A custom feature function to clear all input 
 * fields of product management creation form.
 * @returns void
 */
function clearForm(){
    txtName.value     = "";
    txtCategory.value = "";
    txtCost.value     = "";
    txtPrice.value    = "";
    txtImage.value    = "";
}

// activate or call the function
displayProducts();
