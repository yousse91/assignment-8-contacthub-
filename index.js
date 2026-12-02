var fullNameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var noteInput = document.getElementById("notes");
var isFav = document.getElementById("isFavorite");
var isEmergency = document.getElementById("isEmergency");
var saveContactBtn = document.getElementById("saveContactBtn");
var updateContactBtn = document.getElementById("updateContactBtn");
var searchInput = document.getElementById("searchInput");
var contactPhotoInput = document.getElementById("contactPhoto");
var photoPreview = document.getElementById("photoPreview");
var contactsData = JSON.parse(localStorage.getItem("contacts")) || [];
var updatedIndex;
var lastColorIndex;
var selectedPhoto = "";

saveContactBtn.addEventListener("click", () => {
    addNewContact();
});

updateContactBtn.addEventListener("click", () => {
    editContact();
});

window.addEventListener("DOMContentLoaded", () => {
    displayContacts();
});

searchInput.addEventListener("input", () => {
    searchContacts();
});

contactPhotoInput.addEventListener("change", () => {

    var file = contactPhotoInput.files[0];

    if (!file) {
        return;
    }

    if (!file.type.startsWith("image/")) {
        Swal.fire("Invalid file", "Please choose an image.", "error");
        contactPhotoInput.value = "";
        return;
    }

    if (file.size > 1024 * 1024) {
        Swal.fire("Image is too large", "Please choose an image smaller than 1 MB.", "warning");
        contactPhotoInput.value = "";
        return;
    }

    var reader = new FileReader();

    reader.onload = function () {
        selectedPhoto = reader.result;

        photoPreview.innerHTML = `
            <img src="${selectedPhoto}" alt="Contact Photo">
        `;
    };

    reader.readAsDataURL(file);
});

function addNewContact() {

    if (validateContact() === false) {
        return;
    }

    var contactInfo = {
        fullName: fullNameInput.value,
        phone: phoneInput.value,
        email: emailInput.value,
        address: addressInput.value,
        group: groupInput.value,
        notes: noteInput.value,
        isFav: isFav.checked,
        isEmergency: isEmergency.checked,
        photo: selectedPhoto
    };

    contactsData.push(contactInfo);

    localStorage.setItem("contacts", JSON.stringify(contactsData));

    displayContacts();

    closeModal();

    Swal.fire({
        title: "Contact Added Successfully",
        text: `(${contactInfo.fullName}) has been added to your contacts.`,
        icon: "success"
    });

    clearModalData();
}

function clearModalData() {

    fullNameInput.value = "";
    phoneInput.value = "";
    emailInput.value = "";
    addressInput.value = "";
    groupInput.value = "";
    noteInput.value = "";
    isFav.checked = false;
    isEmergency.checked = false;
    selectedPhoto = "";
    contactPhotoInput.value = "";
    photoPreview.innerHTML = `
        <i class="fas fa-user"></i>
    `;
    updateContactBtn.classList.replace("d-flex", "d-none");
    saveContactBtn.classList.replace("d-none", "d-flex");
    document.getElementById("contactModalLabel").innerHTML = "Add New Contact";
}

function showContactModal() {
    var myModalEl = document.getElementById("contactModal");
    var modal = new bootstrap.Modal(myModalEl);
    modal.show();
    clearModalData();
}

function closeModal() {
    var myModalEl = document.getElementById("contactModal");
    var modal = bootstrap.Modal.getInstance(myModalEl);
    if (modal) {
        modal.hide();
    }
}

function displayContacts() {
    var allContacts = ``;
    var favContacts = ``;
    var emergContacts = ``;
    var favCount = 0;
    var emergCount = 0;

    if (contactsData.length === 0) {
        allContacts = `<p class="alert alert-danger text-center">No contacts found</p>`;
        favContacts = `<p class="alert alert-danger text-center">No favorite contacts found</p>`;
        emergContacts = `<p class="alert alert-danger text-center">No emergency contacts found</p>`;
        document.getElementById("contactsCount").textContent = "0";
        document.getElementById("favoritesCount").textContent = "0";
        document.getElementById("emergencyCount").textContent = "0";
        document.getElementById("rowData").innerHTML = allContacts;
        document.getElementById("favoritesList").innerHTML = favContacts;
        document.getElementById("emergencyList").innerHTML = emergContacts;

        return;
    }

    for (var i = 0; i < contactsData.length; i++) {
        var { name, color } = generateAvatar(contactsData[i].fullName);
        var avatarContent = contactsData[i].photo
            ? `<img src="${contactsData[i].photo}" alt="Contact Photo">`
            : name;
        if (contactsData[i].isFav) {
            favCount++;
            favContacts += `
                <div class="sidebar-contact-card">
                    <div class="sidebar-contact-avatar"
                         style="background: ${color}">
                        ${avatarContent}
                    </div>

                    <div class="sidebar-contact-info">
                        <h5>${contactsData[i].fullName}</h5>
                        <p>${contactsData[i].phone}</p>
                    </div>

                    <a href="tel:${contactsData[i].phone}"
                       class="sidebar-call-btn text-decoration-none favorites-call">
                        <i class="fas fa-phone"></i>
                    </a>

                </div>
            `;
        }
        if (contactsData[i].isEmergency) {
            emergCount++;
            emergContacts += `
                <div class="sidebar-contact-card">

                    <div class="sidebar-contact-avatar"
                         style="background: ${color}">
                        ${avatarContent}
                    </div>

                    <div class="sidebar-contact-info">
                        <h5>${contactsData[i].fullName}</h5>
                        <p>${contactsData[i].phone}</p>
                    </div>

                    <a href="tel:${contactsData[i].phone}"
                       class="sidebar-call-btn text-decoration-none emergency-call">
                        <i class="fas fa-phone"></i>
                    </a>

                </div>
            `;
        }

        allContacts += `
            <div class="col-md-6">
                <div class="contact-card">
                    <div class="contact-header">
                        <div class="contact-avatar
                            ${contactsData[i].isEmergency ? "emergency" : ""}
                            ${contactsData[i].isFav ? "favorite" : ""}"
                            style="background: ${color}">
                            ${avatarContent}
                        </div>

                        <div class="contact-info">
                            <h4>${contactsData[i].fullName}</h4>
                        </div>
                    </div>

                    <div class="contact-details">

                        <div class="contact-detail phone">
                            <i class="fas fa-phone"></i>
                            <span>${contactsData[i].phone}</span>
                        </div>

                        <div class="contact-detail email">
                            <i class="fas fa-envelope"></i>
                            <span>${contactsData[i].email}</span>
                        </div>

                        <div class="contact-detail address">
                            <i class="fas fa-map-marker-alt"></i>
                            <span>${contactsData[i].address}</span>
                        </div>

                    </div>

                    <div class="contact-tags">

                        <span class="tag other">
                            ${contactsData[i].group}
                        </span>

                        <span class="tag emergency ${contactsData[i].isEmergency ? "d-block" : "d-none"}">
                            <i class="fas fa-heartbeat"></i> Emergency
                        </span>

                    </div>

                    <div class="contact-actions">

                        <a href="tel:${contactsData[i].phone}"
                           class="contact-action text-decoration-none call"
                           title="Call">
                            <i class="fas fa-phone"></i>
                        </a>

                        <a href="mailto:${contactsData[i].email}"
                           class="contact-action text-decoration-none email"
                           title="Email">
                            <i class="fas fa-envelope"></i>
                        </a>

                        <button
                            class="contact-action favorite ${contactsData[i].isFav ? "active" : ""}"
                            title="Favorite"
                            onclick="toggleContactFav(${i})">
                            <i class="far fa-star"></i>
                        </button>

                        <button
                            class="contact-action emergency ${contactsData[i].isEmergency ? "active" : ""}"
                            title="Emergency"
                            onclick="toggleContactEmergency(${i})">
                            <i class="far fa-heart"></i>
                        </button>

                        <button
                            class="contact-action"
                            onclick="setEditContactData(${i})"
                            data-bs-toggle="modal"
                            data-bs-target="#contactModal"
                            title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>

                        <button
                            class="contact-action delete"
                            onclick="deleteContact(${i})"
                            title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>

                    </div>

                </div>

            </div>
        `;
    }

    document.getElementById("rowData").innerHTML = allContacts;
    document.getElementById("contactsCount").innerHTML = contactsData.length;
    document.getElementById("totalContacts").innerHTML = contactsData.length;
    document.getElementById("favoritesCount").innerHTML = favCount;
    document.getElementById("emergencyCount").innerHTML = emergCount;
    document.getElementById("favoritesList").innerHTML =
        favContacts ||
        `<p class="alert alert-danger text-center">No favorite contacts found</p>`;

    document.getElementById("emergencyList").innerHTML =
        emergContacts ||
        `<p class="alert alert-danger text-center">No emergency contacts found</p>`;
}

function deleteContact(index) {

    let targetName = contactsData[index].fullName;

    Swal.fire({
        title: `Are you sure you want to delete (${targetName})?`,
        text: "You won't be able to revert this action!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {
            contactsData.splice(index, 1);
            localStorage.setItem("contacts", JSON.stringify(contactsData));

            if (searchInput.value != "") {
                searchContacts();
            } else {
                displayContacts();
            }

            Swal.fire({
                title: "Deleted!",
                text: `(${targetName}) has been deleted from your contacts.`,
                icon: "success"
            });
        }
    });
}

function setEditContactData(index) {

    fullNameInput.value = contactsData[index].fullName;
    emailInput.value = contactsData[index].email;
    phoneInput.value = contactsData[index].phone;
    addressInput.value = contactsData[index].address;
    groupInput.value = contactsData[index].group;
    noteInput.value = contactsData[index].notes;
    isFav.checked = contactsData[index].isFav;
    isEmergency.checked = contactsData[index].isEmergency;
    selectedPhoto = contactsData[index].photo || "";
    photoPreview.innerHTML = selectedPhoto
        ? `<img src="${selectedPhoto}" alt="Contact Photo">`
        : `<i class="fas fa-user"></i>`;

    updateContactBtn.classList.replace("d-none", "d-flex");
    saveContactBtn.classList.replace("d-flex", "d-none");
    document.getElementById("contactModalLabel").innerHTML = "Edit Contact";
    updatedIndex = index;
}

function editContact() {
    var newContact = {
        fullName: fullNameInput.value,
        email: emailInput.value,
        phone: phoneInput.value,
        address: addressInput.value,
        group: groupInput.value,
        notes: noteInput.value,
        isFav: isFav.checked,
        isEmergency: isEmergency.checked,
        photo: selectedPhoto
    };
    contactsData.splice(updatedIndex, 1, newContact);
    localStorage.setItem("contacts", JSON.stringify(contactsData));
    Swal.fire({
        title: "Contact Updated Successfully",
        text: `(${fullNameInput.value}) has been updated to your contacts.`,
        icon: "success"
    });

    if (searchInput.value) {
        searchInput.value = "";
    }

    displayContacts();

    clearModalData();

    closeModal();
}


function toggleContactFav(index) {
    contactsData[index].isFav = !contactsData[index].isFav;
    localStorage.setItem("contacts", JSON.stringify(contactsData));
    displayContacts();
}

function toggleContactEmergency(index) {
    if (contactsData[index].isEmergency) {
        contactsData[index].isEmergency = false;
    } else {
        contactsData[index].isEmergency = true;
    }
    localStorage.setItem("contacts", JSON.stringify(contactsData));
    displayContacts();
}

function searchContacts() {
    let searchTerm = searchInput.value.trim().toLowerCase();
    let allContacts = ``;

    for (let i = 0; i < contactsData.length; i++) {

        if (
            contactsData[i].fullName.toLowerCase().includes(searchTerm) ||
            contactsData[i].email.toLowerCase().includes(searchTerm) ||
            contactsData[i].phone.toLowerCase().includes(searchTerm)
        ) {

            var { name, color } = generateAvatar(contactsData[i].fullName);
            var avatarContent = contactsData[i].photo
                ? `<img src="${contactsData[i].photo}" alt="Contact Photo">`
                : name;
            allContacts += `
                <div class="col-md-6">

                    <div class="contact-card">

                        <div class="contact-header">

                            <div class="contact-avatar
                                ${contactsData[i].isEmergency ? "emergency" : ""}
                                ${contactsData[i].isFav ? "favorite" : ""}"
                                style="background: ${color}">

                                ${avatarContent}

                            </div>

                            <div class="contact-info">
                                <h4>${contactsData[i].fullName}</h4>
                            </div>

                        </div>

                        <div class="contact-details">

                            <div class="contact-detail phone">
                                <i class="fas fa-phone"></i>
                                <span>${contactsData[i].phone}</span>
                            </div>

                            <div class="contact-detail email">
                                <i class="fas fa-envelope"></i>
                                <span>${contactsData[i].email}</span>
                            </div>

                            <div class="contact-detail address">
                                <i class="fas fa-map-marker-alt"></i>
                                <span>${contactsData[i].address}</span>
                            </div>

                        </div>

                        <div class="contact-tags">

                            <span class="tag other">
                                ${contactsData[i].group}
                            </span>

                            <span class="tag emergency ${contactsData[i].isEmergency ? "d-block" : "d-none"}">
                                <i class="fas fa-heartbeat"></i> Emergency
                            </span>

                        </div>

                        <div class="contact-actions">

                            <a href="tel:${contactsData[i].phone}"
                               class="contact-action text-decoration-none call"
                               title="Call">
                                <i class="fas fa-phone"></i>
                            </a>

                            <a href="mailto:${contactsData[i].email}"
                               class="contact-action text-decoration-none email"
                               title="Email">
                                <i class="fas fa-envelope"></i>
                            </a>

                            <button
                                class="contact-action favorite ${contactsData[i].isFav ? "active" : ""}"
                                title="Favorite"
                                onclick="toggleContactFav(${i})">
                                <i class="fas fa-star"></i>
                            </button>

                            <button
                                class="contact-action emergency ${contactsData[i].isEmergency ? "active" : ""}"
                                title="Emergency"
                                onclick="toggleContactEmergency(${i})">
                                <i class="fas fa-heartbeat"></i>
                            </button>

                            <button
                                class="contact-action delete"
                                title="Delete"
                                onclick="deleteContact(${i})">
                                <i class="fas fa-trash"></i>
                            </button>

                            <button
                                class="contact-action edit"
                                title="Edit"
                                onclick="setEditContactData(${i})"
                                data-bs-toggle="modal"
                                data-bs-target="#contactModal">
                                <i class="fas fa-edit"></i>
                            </button>

                        </div>

                    </div>

                </div>
            `;
        }
    }

    document.getElementById("rowData").innerHTML = allContacts;
}

function generateAvatar(contactName) {
    var avatar = {
        name: contactName
            .trim()
            .split(" ")
            .map((word) => word[0])
            .splice(0, 2)
            .join("")
            .toUpperCase(),
        color: randomColor(contactName)
    };

    return avatar;
}

function randomColor(contactName) {
    var colors = [
        "#6366f1",
        "#3b82f6",
        "#f97316",
        "#ef4444",
        "#ec4899",
        "#eab308",
        "#10b981"
    ];
    return colors[contactName.length % colors.length];
}


function validateContact() {
    if (fullNameInput.value.trim() === "") {
        Swal.fire("Error", "Please enter your full name", "error");
        return false;
    }

    if (fullNameInput.value.trim().length < 3) {
        Swal.fire("Error", "Name must be at least 3 characters", "error");
        return false;
    }

    var phonePattern = /^01[0125][0-9]{8}$/;

    if (!phonePattern.test(phoneInput.value.trim())) {
        Swal.fire("Error", "Please enter a valid Egyptian phone number", "error");
        return false;
    }

    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (
        emailInput.value.trim() !== "" &&
        !emailPattern.test(emailInput.value.trim())
    ) {
        Swal.fire("Error", "Please enter a valid email address", "error");
        return false;
    }

    return true;
}
