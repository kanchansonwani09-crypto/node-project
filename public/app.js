//post : save in db
async function saveItem() {
  const photo = document.getElementById('photo').files[0]
  const name = document.getElementById('name').value || 'Unknown'

  const formData = new FormData()
  formData.append('photo', photo)
  formData.append('object_name', name)

  fetch('/api/items', {
  method: 'POST',
  body: formData
})
.then(res => res.json())
.then(data => {
  if (data.ai) {
    openItemDetail(data.id)
  } else {
    // alert('AI analysis failed. Please fill manually.')
  }
})

  loadItems()
}


//get::fetch photo details
async function loadItems() {
  const res = await fetch('/api/items',{
    method: 'GET'
  })
  
  const items = await res.json()

  const container = document.getElementById('items')
  container.innerHTML = ''

  items.forEach(item => {
  const div = document.createElement('div')
  div.className = 'item-card'
  div.innerHTML = `
    <img src="/uploads/${item.photo}" width="120"  />
    <p>${item.object_name || 'Unnamed item'}</p>
    <p>${item.description || 'No Description Found'}</p>
    `

  div.onclick = () => openItemDetail(item.id)
  container.appendChild(div)
})

}

let currentItemId = null

function openItemDetail(id) {
  fetch(`/api/items/${id}`,{
    method: 'GET'
  }).then(res => res.json())
    .then(item => {
      currentItemId = item.id
var photo = `/uploads/${item.photo}`
      document.getElementById('detail-image').src = photo
      document.getElementById('detail-name').value = item.object_name || ''
      document.getElementById('detail-description').value = item.description || ''
      // document.getElementById('detail-low').value = item.low_value || ''
      // document.getElementById('detail-medium').value = item.medium_value || ''
      // document.getElementById('detail-high').value = item.high_value || ''

      document.getElementById('item-detail').style.display = 'block'
    })
}


function saveItemDetail() {
  fetch(`/api/items/${currentItemId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      label: document.getElementById('detail-name').value,
      description: document.getElementById('detail-description').value,
      low_value: document.getElementById('detail-low').value,
      medium_value: document.getElementById('detail-medium').value,
      high_value: document.getElementById('detail-high').value
    })
  })
  .then(() => {
    alert('Saved')
    closeDetail()
    loadItems()
  })
}

function closeDetail() {
  document.getElementById('item-detail').style.display = 'none'
}


loadItems()
