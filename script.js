let game
let SIZE = 4
let board
let loadedSavedGame

function createBoard(size) {return Array.from({ length: size }, () => Array(size).fill(0))}

function init() {
  game.innerHTML = ""
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const div = document.createElement("div")
      div.id = i.toString() + j.toString()
      div.classList.add("cell")
      updateCellContent(div, board[i][j])
      game.appendChild(div)
    }
  }
}

function updateCellContent(div, value) {
  div.innerHTML = ""
  div.className = "cell"
  div.dataset.value = value
  if (value > 0) {
    div.classList.add("tile", "tile-" + value)
    const img = document.createElement("img")
    img.src = "assets/svg/numbers/" + value + ".svg"
    img.alt = value.toString()
    div.appendChild(img)
  }
}

function updateBoardDOM() {
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      const div = document.getElementById(i.toString() + j.toString())
      if (div) updateCellContent(div, board[i][j])
    }
  }
}

function slideAndCombine(rowOrCollum) {
  const nonZeroTiles = rowOrCollum.filter((tileValue) => {
    return (tileValue > 0)
  })
  const result = []
  let moved = false
  for (let i = 0; i < nonZeroTiles.length; i++) {
    if (i + 1 < nonZeroTiles.length && nonZeroTiles[i] === nonZeroTiles[i + 1]) {
      result.push(nonZeroTiles[i] * 2)
      i++
      moved = true
    } else {
      result.push(nonZeroTiles[i])
    }
  }
  while (result.length < rowOrCollum.length) result.push(0)
  moved ||= JSON.stringify(rowOrCollum) !== JSON.stringify(result)
  return {result, moved}
}

function spawnTile() {
  const emptyTiles = []
  for (let i = 0; i < SIZE; i++) {
    for (let j = 0; j < SIZE; j++) {
      if (board[i][j] === 0) emptyTiles.push([i, j])
    }
  }
  if (emptyTiles.length === 0) return false
  const [i, j] = emptyTiles[Math.floor(Math.random() * emptyTiles.length)]
  board[i][j] = 2
  return true
}

function move(direction) {
  let moved = false;

  if (direction === "left") {
    for (let i = 0; i < SIZE; i++) {
      const combinedTiles = slideAndCombine(board[i])
      moved ||= combinedTiles.moved
      board[i] = combinedTiles.result
    }
  } else if (direction === "right") {
    for (let i = 0; i < SIZE; i++) {
      const combinedTiles = slideAndCombine([...board[i]].reverse())
      moved ||= combinedTiles.moved
      board[i] = combinedTiles.result.reverse()
    }
  } else if (direction === "up") {
    for (let col = 0; col < SIZE; col++) {
      const column = []
      for (let row = 0; row < SIZE; row++) column.push(board[row][col])
      const combinedTiles = slideAndCombine(column)
      moved ||= combinedTiles.moved
      for (let row = 0; row < SIZE; row++) board[row][col] = combinedTiles.result[row]
    }
  } else if (direction === "down") {
    for (let col = 0; col < SIZE; col++) {
      const column = []
      for (let row = 0; row < SIZE; row++) column.push(board[row][col])
      const combinedTiles = slideAndCombine(column.reverse())
      moved ||= combinedTiles.moved
      const restored = combinedTiles.result.reverse()
      for (let row = 0; row < SIZE; row++) board[row][col] = restored[row]
    }
  }
  
  if (moved) {
    spawnTile()
    updateBoardDOM()
    saveGameState()
  }
  
  if (!hasEmptyTiles() && !canMerge()) {
    localStorage.removeItem("gameState_" + SIZE.toString())
    showGameOver()
  }
  return moved
}

function up() {move("up")}
function down() {move("down")}
function left() {move("left")}
function right() {move("right")}

function hasEmptyTiles() {
  for (let i = 0; i < SIZE; i++) for (let j = 0; j < SIZE; j++) if (board[i][j] === 0) return true
  return false
}

function canMerge(){
  for (let i = 0; i < SIZE; i++){
    for (let j = 0; j < SIZE - 1; j++) if (board[i][j] === board[i][j + 1]) return true
  }
  for (let j = 0; j < SIZE; j++){
    for (let i = 0; i < SIZE - 1; i++) if (board[i][j] === board[i + 1][j]) return true
  }
  return false
}

function showGameOver() {
  const overlay = document.getElementById("overlay")
  if (!overlay) return
  overlay.classList.remove("hidden")
}

function hideOverlay() {
  const overlay = document.getElementById("overlay")
  if (!overlay) return
  overlay.classList.add("hidden")
}

function setSize(size) {
  SIZE = size
  document.documentElement.style.setProperty("--grid-size", SIZE)
  game?.style.setProperty("--grid-size", SIZE)

  const root = document.documentElement
  const radius = Math.max(0.4, 1.3 - (SIZE-4)*0.15)
  root.style.setProperty("--cell-radius", radius + "rem")
  const gap = Math.max(3, Math.round(10 - (SIZE-4)*0.8)) + "px"
  root.style.setProperty("--gap", gap)
}

function saveGameState() {
  const key = "gameState_" + SIZE.toString()
  localStorage.setItem(key, JSON.stringify(board))
  localStorage.setItem("gridSize", SIZE)
}

function loadGameState() {
  const savedSize = localStorage.getItem("gridSize")
  if (savedSize) {
    SIZE = parseInt(savedSize)
    board = createBoard(SIZE)

    const key = "gameState_" + SIZE.toString()
    const savedBoard = localStorage.getItem(key)
    if (savedBoard) {
      board = JSON.parse(savedBoard)
      loadedSavedGame = true
    }

    const sizeRange = document.getElementById("sizeRange")
    const sizeLabel = document.getElementById("sizeLabel")
    sizeLabel.textContent = SIZE.toString() + "x" + SIZE.toString()
    sizeRange.value = SIZE
  }
}

document.addEventListener("DOMContentLoaded", () => {
  game = document.getElementById("game")
  loadGameState()
  registerInputListeners()
  registerGridSizing()
  registerRestart()
  registerThemeHandling()
  prepareGame(SIZE)
})

function prepareGame(size, reset = false) {
  setSize(size)
  if (!loadedSavedGame || reset) {
    board = createBoard(SIZE)
    spawnTile()
    spawnTile()
    loadedSavedGame = false
  }
  init()
  updateBoardDOM()
  hideOverlay()
}

function registerInputListeners() {
  document.addEventListener(("keydown"), (e) => {
    const key = e.key
    if (key === "w" || key === "ArrowUp") up()
    else if (key === "s" || key === "ArrowDown") down()
    else if (key === "d" || key === "ArrowRight") right()
    else if (key === "a" || key === "ArrowLeft") left()
  })

  let touchStartX = 0
  let touchStartY = 0
  
  document.addEventListener("touchstart", (e) => {
    touchStartX = e.touches[0].clientX
    touchStartY = e.touches[0].clientY
  })
  
  document.addEventListener("touchend", (e) => {
    const touchEndX = e.changedTouches[0].clientX
    const touchEndY = e.changedTouches[0].clientY
    const diffX = touchStartX - touchEndX
    const diffY = touchStartY - touchEndY
    const minSwipe = 30
    
    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX < -minSwipe) { right() }
      else if (diffX > minSwipe) { left() }
    } else {
      if (diffY < -minSwipe) { down() }
      else if (diffY > minSwipe) { up() }
    }
  })
}

function registerRestart() {
  const restartButton = document.getElementById("restart")
  const overlayRestart = document.getElementById("overlay-restart")
  const overlay = document.getElementById("overlay")

  restartButton?.addEventListener("click", () => prepareGame(SIZE, true))
  overlayRestart?.addEventListener("click", () => prepareGame(SIZE, true))
  overlay.addEventListener(("click"), () => hideOverlay())
  overlay.addEventListener(("touchend"), (e) => {
    e.preventDefault()
    hideOverlay()
  })
}

function registerGridSizing() {
  const sizeRange = document.getElementById("sizeRange")
  const sizeLabel = document.getElementById("sizeLabel")

  if (sizeRange) {
    sizeRange.addEventListener("input", (event) => {
      const value = parseInt(event.target.value)
      sizeLabel.textContent = value.toString() + "x" + value.toString()
    })
    sizeRange.addEventListener("change", (event) => {
      SIZE = parseInt(event.target.value) 
      localStorage.setItem("gridSize", SIZE)
      loadGameState()
      prepareGame(parseInt(event.target.value), localStorage.getItem("gameState_" + SIZE.toString()) === null)
    })
  }
}

function registerThemeHandling() {
  const themeButtons = document.querySelectorAll(".theme-btn")
  const themes = ["normal", "glowy", "light", "rainbow"]
  const savedTheme = localStorage.getItem("selectedTheme") || "normal"
  const themeIndex = themes.indexOf(savedTheme)
  
  themeButtons.forEach(b => b.classList.remove("active"))
  
  if (themeIndex !== -1 && themeButtons[themeIndex]) {
    themeButtons[themeIndex].classList.add("active")
    document.body.className = "theme-" + savedTheme
  } else {
    themeButtons[0]?.classList.add("active")
    document.body.className = "theme-normal"
    localStorage.setItem("selectedTheme", "normal")
  }
  
  themeButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      themeButtons.forEach(element => element.classList.remove("active"))
      button.classList.add("active")
      document.body.className = "theme-" + themes[index]
      localStorage.setItem("selectedTheme", themes[index])
    })
  })
}