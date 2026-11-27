// Unified keyboard and mouse input controller with canvas coordinate mapping and UI hitboxes.

export function createInputController(canvas, logicalWidth, logicalHeight) {
  const held = new Set();
  const pressed = new Set();
  const pointer = {
    x: logicalWidth * 0.5,
    y: logicalHeight * 0.5,
    leftDown: false,
    leftPressed: false,
    rightPressed: false,
  };
  let uiHitboxes = [];

  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return { x: 0, y: 0 };
    return {
      x: ((clientX - rect.left) / rect.width) * logicalWidth,
      y: ((clientY - rect.top) / rect.height) * logicalHeight,
    };
  }

  function handleKeyDown(ev) {
    const code = ev.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(code)) {
      ev.preventDefault();
    }
    if (!held.has(code)) {
      pressed.add(code);
    }
    held.add(code);
  }

  function handleKeyUp(ev) {
    held.delete(ev.code);
  }

  function handlePointerMove(ev) {
    const pt = toLogicalCoords(ev.clientX, ev.clientY);
    pointer.x = pt.x;
    pointer.y = pt.y;
  }

  function handleMouseDown(ev) {
    const pt = toLogicalCoords(ev.clientX, ev.clientY);
    pointer.x = pt.x;
    pointer.y = pt.y;
    if (ev.button === 0) {
      pointer.leftDown = true;
      pointer.leftPressed = true;
    } else if (ev.button === 2) {
      pointer.rightPressed = true;
    }
  }

  function handleMouseUp(ev) {
    if (ev.button === 0) {
      pointer.leftDown = false;
    }
  }

  function handleContextMenu(ev) {
    ev.preventDefault();
  }

  window.addEventListener('keydown', handleKeyDown, { passive: false });
  window.addEventListener('keyup', handleKeyUp);
  canvas.addEventListener('mousemove', handlePointerMove);
  canvas.addEventListener('mousedown', handleMouseDown);
  window.addEventListener('mouseup', handleMouseUp);
  canvas.addEventListener('contextmenu', handleContextMenu);

  return {
    pointer,
    clearFrameEdges() {
      pressed.clear();
      pointer.leftPressed = false;
      pointer.rightPressed = false;
    },
    clearHitboxes() {
      uiHitboxes = [];
    },
    registerHitbox(id, x, y, w, h) {
      uiHitboxes.push({ id, x, y, w, h });
    },
    findClickedHitbox() {
      if (!pointer.leftPressed) return null;
      for (let i = uiHitboxes.length - 1; i >= 0; i--) {
        const box = uiHitboxes[i];
        if (pointer.x >= box.x && pointer.x <= box.x + box.w && pointer.y >= box.y && pointer.y <= box.y + box.h) {
          return box.id;
        }
      }
      return null;
    },
    isHovered(id) {
      const box = uiHitboxes.find((b) => b.id === id);
      if (!box) return false;
      return pointer.x >= box.x && pointer.x <= box.x + box.w && pointer.y >= box.y && pointer.y <= box.y + box.h;
    },
    isMoveRight() {
      return held.has('ArrowRight') || held.has('KeyD');
    },
    isMoveLeft() {
      return held.has('ArrowLeft') || held.has('KeyA');
    },
    isJumpHeld() {
      return held.has('Space') || held.has('ArrowUp') || held.has('KeyW') || pointer.leftDown;
    },
    wasJumpPressed() {
      return pressed.has('Space') || pressed.has('ArrowUp') || pressed.has('KeyW') || pointer.leftPressed;
    },
    isHideHeld() {
      return held.has('ArrowDown') || held.has('KeyS') || held.has('KeyE');
    },
    wasDashPressed() {
      return pressed.has('ShiftLeft') || pressed.has('ShiftRight') || pointer.rightPressed;
    },
    wasDecoyPressed() {
      return pressed.has('KeyQ') || pressed.has('KeyF');
    },
    wasPausePressed() {
      return pressed.has('KeyP') || pressed.has('Escape');
    },
    wasMutePressed() {
      return pressed.has('KeyM');
    },
    wasRestartPressed() {
      return pressed.has('KeyR');
    },
    wasStartPressed() {
      return pressed.has('Space') || pressed.has('Enter');
    },
  };
}
