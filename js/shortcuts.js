// 快捷方式模块：节点树渲染、文件夹卡片、拖拽移动、右键菜单与对话框

import { items, saveItems, uid, settings } from './storage.js';
import { PRESET_SITES, findPresetForNode, createPresetIcon } from './presets.js';

const rootEl = document.getElementById('shortcuts');

// 记录已展开的文件夹（会话内保持状态）
const expandedFolders = new Set();

// 网址补全协议
function normalizeUrl(url) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`;
}

// ===== 节点树操作 =====

// 按 id 查找节点，返回 { node, list, index, parentId }，list 为节点所在的数组
function locate(id, list = items, parentId = null) {
  for (let i = 0; i < list.length; i++) {
    if (list[i].id === id) return { node: list[i], list, index: i, parentId };
    if (list[i].type === 'folder') {
      const found = locate(id, list[i].children, list[i].id);
      if (found) return found;
    }
  }
  return null;
}

// 移动节点到目标父级列表的指定索引位置（targetId 为 null 表示根级）
function moveNode(id, targetId, insertIndex = null) {
  if (id === targetId) return false;
  const found = locate(id);
  if (!found) return false;

  let targetList = items;
  if (targetId) {
    const target = locate(targetId);
    if (!target || target.node.type !== 'folder') return false;
    // 禁止把文件夹拖进自身或其子孙文件夹
    if (found.node.type === 'folder' && locate(targetId, [found.node])) {
      return false;
    }
    targetList = target.node.children;
  }

  let idx = insertIndex === null ? targetList.length : insertIndex;
  if (found.list === targetList) {
    if (idx > found.index) idx--;
    if (idx === found.index) return false;
  }

  found.list.splice(found.index, 1);
  idx = Math.max(0, Math.min(idx, targetList.length));
  targetList.splice(idx, 0, found.node);
  saveItems();
  return true;
}

function removeNode(id) {
  const found = locate(id);
  if (!found) return;
  renderWithFlip(() => {
    found.list.splice(found.index, 1);
    if (settings.layoutStyle === 'tiles') compactEmptyColumns();
    saveItems();
    return true;
  });
}

// ===== 渲染 =====

function render() {
  rootEl.replaceChildren();
  if (settings.layoutStyle === 'tiles') {
    renderTilesLayout();
  } else {
    items.forEach((node) => rootEl.appendChild(renderNode(node)));
    rootEl.appendChild(renderAddButton(null));
  }
}

// 构建图标内容：优先使用预设矢量图标，其次站点 favicon，加载失败时回退为首字母
function appendLinkIconContent(iconEl, node, size = 28) {
  const preset = findPresetForNode(node);
  const presetSvg = preset ? createPresetIcon(preset.id, size) : null;
  if (presetSvg) {
    iconEl.appendChild(presetSvg);
    return;
  }
  const img = document.createElement('img');
  try {
    img.src = `https://www.google.com/s2/favicons?sz=64&domain_url=${encodeURIComponent(node.url)}`;
  } catch {
    /* 忽略非法 URL */
  }
  img.alt = '';
  img.addEventListener('error', () => {
    img.remove();
    iconEl.textContent = (node.name[0] || '?').toUpperCase();
  });
  iconEl.appendChild(img);
}

// 快捷方式（link）卡片
function renderLink(node) {
  const link = document.createElement('a');
  link.className = 'shortcut';
  link.href = node.url;
  link.title = node.name;
  link.dataset.id = node.id;

  const icon = document.createElement('div');
  icon.className = 'shortcut-icon';
  appendLinkIconContent(icon, node, 28);

  const label = document.createElement('span');
  label.className = 'shortcut-name';
  label.textContent = node.name;

  link.append(icon, label, renderRemoveButton(node.id));
  bindDrag(link, node.id);
  return link;
}

// ===== Win10 磁贴风格渲染 =====

function renderTileLink(node) {
  const size = node.tileSize || 'medium';
  const tile = document.createElement('a');
  tile.className = `tile tile-size-${size}`;
  tile.href = node.url;
  tile.title = node.name;
  tile.dataset.id = node.id;

  const icon = document.createElement('div');
  icon.className = 'tile-icon';
  appendLinkIconContent(icon, node, size === 'small' ? 20 : size === 'large' ? 40 : 30);

  const label = document.createElement('span');
  label.className = 'tile-name';
  label.textContent = node.name;

  tile.append(icon, label, renderRemoveButton(node.id));
  bindDrag(tile, node.id);
  return tile;
}

function renderTileFolder(node) {
  const expanded = expandedFolders.has(node.id);
  const size = node.tileSize || 'medium';
  const wrap = document.createElement('div');
  wrap.className = `tile-folder-wrap tile-size-${size}${expanded ? ' expanded' : ''}`;
  wrap.dataset.id = node.id;

  const tile = document.createElement('div');
  tile.className = `tile tile-folder tile-size-${size}`;
  tile.title = expanded ? '点击折叠' : '点击展开';

  const icon = document.createElement('div');
  icon.className = 'tile-icon';
  icon.textContent = expanded ? '📂' : '📁';

  const label = document.createElement('span');
  label.className = 'tile-name';
  label.textContent = node.name;

  if (node.children.length > 0) {
    const count = document.createElement('span');
    count.className = 'tile-count';
    count.textContent = node.children.length;
    tile.append(icon, label, count, renderRemoveButton(node.id));
  } else {
    tile.append(icon, label, renderRemoveButton(node.id));
  }

  tile.addEventListener('click', (e) => {
    if (e.target.closest('.shortcut-remove')) return;
    if (expanded) expandedFolders.delete(node.id);
    else expandedFolders.add(node.id);
    render();
  });

  wrap.appendChild(tile);

  if (expanded) {
    const subWrap = document.createElement('div');
    subWrap.className = 'tile-subgrid-wrap';

    const subHead = document.createElement('div');
    subHead.className = 'tile-subgrid-head';
    const subTitle = document.createElement('span');
    subTitle.textContent = node.name;
    const subAddBtn = document.createElement('button');
    subAddBtn.type = 'button';
    subAddBtn.className = 'tile-group-btn';
    subAddBtn.title = '添加快捷方式';
    subAddBtn.textContent = '+';
    subAddBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openAddShortcutDialog(node.id, 'presets');
    });
    subHead.append(subTitle, subAddBtn);

    const subGrid = document.createElement('div');
    subGrid.className = 'tile-subgrid';
    node.children.forEach((child) => {
      subGrid.appendChild(
        child.type === 'folder' ? renderTileFolder(child) : renderTileLink(child)
      );
    });
    bindDropZone(subGrid, node.id);
    subWrap.append(subHead, subGrid);
    wrap.appendChild(subWrap);
  }

  bindDrag(wrap, node.id);
  return wrap;
}

function renderTileGroup({ id, name, children, isRoot = false }) {
  const group = document.createElement('section');
  group.className = 'tile-group';
  group.dataset.id = id || '__root_group__';

  const head = document.createElement('div');
  head.className = 'tile-group-head';

  const title = document.createElement('span');
  title.className = 'tile-group-title';
  title.textContent = name;
  head.appendChild(title);

  const actions = document.createElement('div');
  actions.className = 'tile-group-actions';

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.className = 'tile-group-btn';
  addBtn.title = '添加快捷方式';
  addBtn.textContent = '+';
  addBtn.addEventListener('click', () => openAddShortcutDialog(id, 'presets'));
  actions.appendChild(addBtn);

  if (!isRoot && id) {
    const renameBtn = document.createElement('button');
    renameBtn.type = 'button';
    renameBtn.className = 'tile-group-btn';
    renameBtn.title = '重命名分组';
    renameBtn.textContent = '✎';
    renameBtn.addEventListener('click', () => renameNode(id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'tile-group-btn danger';
    delBtn.title = '删除分组';
    delBtn.textContent = '×';
    delBtn.addEventListener('click', () => removeNode(id));

    actions.append(renameBtn, delBtn);
  }
  head.appendChild(actions);

  const grid = document.createElement('div');
  grid.className = 'tile-group-grid';
  children.forEach((child) => {
    grid.appendChild(
      child.type === 'folder' ? renderTileFolder(child) : renderTileLink(child)
    );
  });

  group.append(head, grid);

  if (id) {
    bindDrag(group, id);
  }

  return group;
}

function renderTilesLayout() {
  const rootLinks = items.filter((n) => n.type !== 'folder');
  const rootFolders = items.filter((n) => n.type === 'folder');

  const scale = Number(settings.iconScale || 1);
  const groupWidth = 294 * scale;
  const gap = 32;
  const maxFitCols = Math.max(
    1,
    Math.floor((window.innerWidth * 0.96 + gap) / (groupWidth + gap))
  );

  // 为尚未指定列的分组分配初始列（保留用户后续自由拖动的结果）
  let assignedChanged = false;
  rootFolders.forEach((folder, idx) => {
    if (typeof folder.tileCol !== 'number') {
      folder.tileCol = idx % Math.min(maxFitCols, 4);
      assignedChanged = true;
    }
  });
  if (assignedChanged) saveItems();

  const maxUserCol = rootFolders.reduce((m, f) => Math.max(m, f.tileCol || 0), 0);
  const activeCols = Math.min(maxFitCols, Math.max(maxUserCol + 1, rootFolders.length >= 1 ? 2 : 1));
  // 拖动分组期间按 dragSessionColCount 保持列数（仅在鼠标向右移出最右列时才扩展新列）
  const renderCols = draggingIsGroup
    ? Math.min(maxFitCols, Math.max(activeCols, dragSessionColCount))
    : activeCols;

  const columnsWrap = document.createElement('div');
  columnsWrap.className = 'tile-columns';

  const cols = Array.from({ length: renderCols }, (_, colIdx) => {
    const col = document.createElement('div');
    col.className = 'tile-column';
    col.dataset.col = String(colIdx);
    columnsWrap.appendChild(col);
    return col;
  });

  if (rootLinks.length > 0 || rootFolders.length === 0) {
    cols[0].appendChild(
      renderTileGroup({
        id: null,
        name: '常用',
        children: rootLinks,
        isRoot: true,
      })
    );
  }

  rootFolders.forEach((folder) => {
    const colIdx = Math.min(renderCols - 1, Math.max(0, folder.tileCol || 0));
    cols[colIdx].appendChild(
      renderTileGroup({
        id: folder.id,
        name: folder.name,
        children: folder.children,
      })
    );
  });

  cols.forEach((col) => {
    if (!col.children.length) col.classList.add('tile-column-empty');
  });

  const newGroupBtn = document.createElement('button');
  newGroupBtn.type = 'button';
  newGroupBtn.className = 'tile-new-group';
  newGroupBtn.title = '新建分组（对应经典模式中的文件夹）';
  newGroupBtn.innerHTML = '<span>+</span><span>新建分组</span>';
  newGroupBtn.addEventListener('click', () => createFolder(null));

  rootEl.append(columnsWrap, newGroupBtn);
}

// 文件夹卡片：可展开/折叠，内部可嵌套
function renderFolder(node) {
  const expanded = expandedFolders.has(node.id);
  const card = document.createElement('div');
  card.className = `folder-card${expanded ? ' expanded' : ''}`;
  card.dataset.id = node.id;

  const head = document.createElement('div');
  head.className = 'shortcut folder-head';
  head.title = expanded ? '点击折叠' : '点击展开';

  const icon = document.createElement('div');
  icon.className = 'shortcut-icon folder-icon';
  icon.textContent = expanded ? '📂' : '📁';

  const label = document.createElement('span');
  label.className = 'shortcut-name';
  label.textContent = node.name;

  if (node.children.length > 0) {
    const count = document.createElement('span');
    count.className = 'folder-count';
    count.textContent = node.children.length;
    head.append(icon, label, count);
  } else {
    head.append(icon, label);
  }
  head.appendChild(renderRemoveButton(node.id));

  head.addEventListener('click', (e) => {
    if (e.target.closest('.shortcut-remove')) return;
    if (expanded) expandedFolders.delete(node.id);
    else expandedFolders.add(node.id);
    render();
  });

  card.appendChild(head);

  if (expanded) {
    const body = document.createElement('div');
    body.className = 'folder-body';
    node.children.forEach((child) => body.appendChild(renderNode(child)));
    body.appendChild(renderAddButton(node.id));
    card.appendChild(body);
  }

  bindDrag(card, node.id);
  return card;
}

function renderNode(node) {
  return node.type === 'folder' ? renderFolder(node) : renderLink(node);
}

// 悬停时显示的删除按钮
function renderRemoveButton(id) {
  const btn = document.createElement('button');
  btn.className = 'shortcut-remove';
  btn.title = '删除';
  btn.textContent = '×';
  btn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    removeNode(id);
  });
  return btn;
}

// 添加快捷方式到指定父级（null 为根级）
function addNodesToParent(parentId, newNodes) {
  if (!newNodes.length) return;
  if (parentId) {
    const folder = locate(parentId);
    if (!folder) return;
    folder.node.children.push(...newNodes);
    expandedFolders.add(parentId);
  } else {
    items.push(...newNodes);
  }
  saveItems();
  render();
}

// “添加”按钮，parentId 为 null 时添加到根级
function renderAddButton(parentId) {
  const btn = document.createElement('button');
  btn.className = 'shortcut shortcut-add';
  btn.title = '添加快捷方式';
  const icon = document.createElement('div');
  icon.className = 'shortcut-icon';
  icon.textContent = '+';
  const label = document.createElement('span');
  label.className = 'shortcut-name';
  label.textContent = '添加';
  btn.append(icon, label);
  btn.addEventListener('click', () => openAddShortcutDialog(parentId, 'presets'));
  return btn;
}

// ===== 拖拽（所见即所得 100% 不透明浮层 + FLIP 平滑重排） =====

let draggingId = null;
let draggingIsGroup = false;
let dragInitialColCount = 0;
let dragSessionColCount = 0;
let lastLiveSwapAt = 0;
let pendingDrag = null;
let floatingEl = null;
let dragStartX = 0;
let dragStartY = 0;
let suppressNextClick = false;

// 拖动结束后压缩空列编号，保持列索引连续
function compactEmptyColumns() {
  const rootLinks = items.filter((n) => n.type !== 'folder');
  const rootFolders = items.filter((n) => n.type === 'folder');
  const used = new Set(rootFolders.map((f) => f.tileCol || 0));
  if (rootLinks.length > 0 || rootFolders.length === 0) used.add(0);
  const sorted = [...used].sort((a, b) => a - b);
  const remap = new Map(sorted.map((oldCol, newCol) => [oldCol, newCol]));
  let changed = false;
  rootFolders.forEach((f) => {
    const mapped = remap.get(f.tileCol || 0) ?? 0;
    if (f.tileCol !== mapped) {
      f.tileCol = mapped;
      changed = true;
    }
  });
  if (changed) saveItems();
  return changed;
}

// 记录所有带 data-id 元素的位置并在重排后执行 FLIP 平滑过渡
function renderWithFlip(mutateFn) {
  const firstRects = new Map();
  rootEl.querySelectorAll('[data-id]').forEach((el) => {
    firstRects.set(el.dataset.id, el.getBoundingClientRect());
  });

  const changed = mutateFn();
  if (!changed) return false;

  render();

  if (draggingId) {
    const activeEl = rootEl.querySelector(`[data-id="${draggingId}"]`);
    if (activeEl) activeEl.classList.add('dragging-placeholder');
  }

  rootEl.querySelectorAll('[data-id]').forEach((el) => {
    const id = el.dataset.id;
    if (id === draggingId) return;
    const first = firstRects.get(id);
    if (!first) return;
    const last = el.getBoundingClientRect();
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;

    el.style.transition = 'none';
    el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
    requestAnimationFrame(() => {
      el.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
      el.style.transform = '';
      const cleanup = () => {
        el.style.transition = '';
        el.removeEventListener('transitionend', cleanup);
      };
      el.addEventListener('transitionend', cleanup);
      setTimeout(cleanup, 300);
    });
  });

  return true;
}

function bindDrag(el, id) {
  el.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (e.target.closest('.shortcut-remove, .tile-group-btn, .tile-add, .shortcut-add')) return;
    const isGroup = el.classList.contains('tile-group');
    // 分组仅允许通过标题栏拖动
    if (isGroup && !e.target.closest('.tile-group-head')) return;
    // 避免展开子文件夹内拖动子项时误触发外层
    if (e.target.closest('[data-id]') !== el) return;

    pendingDrag = { el, id, isGroup };
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  });
}

function startPointerDrag(clientX, clientY) {
  const { el, id, isGroup } = pendingDrag;
  pendingDrag = null;
  draggingId = id;
  draggingIsGroup = isGroup;
  suppressNextClick = true;

  window.getSelection()?.removeAllRanges();
  document.body.classList.add('is-dragging');

  const rect = el.getBoundingClientRect();
  floatingEl = el.cloneNode(true);
  floatingEl.className = `${el.className} drag-floating`;
  floatingEl.style.left = `${rect.left}px`;
  floatingEl.style.top = `${rect.top}px`;
  floatingEl.style.width = `${rect.width}px`;
  floatingEl.style.height = `${rect.height}px`;
  floatingEl.style.transform = `translate3d(${clientX - dragStartX}px, ${clientY - dragStartY}px, 0)`;
  document.body.appendChild(floatingEl);

  if (isGroup) {
    dragInitialColCount = rootEl.querySelectorAll('.tile-column').length;
    dragSessionColCount = dragInitialColCount;
    document.body.classList.add('dragging-group');
  }

  const activeEl = rootEl.querySelector(`[data-id="${id}"]`);
  if (activeEl) activeEl.classList.add('dragging-placeholder');
}

function handleDragHover(clientX, clientY) {
  if (Date.now() - lastLiveSwapAt < 110) return;
  const hit = document.elementFromPoint(clientX, clientY);
  if (!hit) return;

  if (draggingIsGroup) {
    // 仅当鼠标向右侧移出当前最右列时，才动态扩展新列
    const allCols = rootEl.querySelectorAll('.tile-column');
    const lastCol = allCols[allCols.length - 1];
    if (lastCol) {
      const lastRect = lastCol.getBoundingClientRect();
      const scale = Number(settings.iconScale || 1);
      const maxFitCols = Math.max(
        1,
        Math.floor((window.innerWidth * 0.96 + 32) / (294 * scale + 32))
      );
      if (
        clientX > lastRect.right + 8 &&
        allCols.length < maxFitCols &&
        lastCol.children.length > 0
      ) {
        const newColIdx = allCols.length;
        dragSessionColCount = newColIdx + 1;
        const dragged = locate(draggingId);
        if (dragged) {
          const moved = renderWithFlip(() => {
            dragged.node.tileCol = newColIdx;
            saveItems();
            return true;
          });
          if (moved) lastLiveSwapAt = Date.now();
        }
        return;
      }
    }

    const targetGroup = hit.closest('.tile-group[data-id]');
    if (
      targetGroup &&
      targetGroup.dataset.id !== '__root_group__' &&
      targetGroup.dataset.id !== draggingId
    ) {
      const dragged = locate(draggingId);
      const target = locate(targetGroup.dataset.id);
      if (!dragged || !target) return;
      const rect = targetGroup.getBoundingClientRect();
      const before = clientY < rect.top + rect.height / 2;
      const insertIdx = before ? target.index : target.index + 1;
      const targetCol = target.node.tileCol || 0;

      const moved = renderWithFlip(() => {
        const colChanged = dragged.node.tileCol !== targetCol;
        dragged.node.tileCol = targetCol;
        const orderChanged = moveNode(draggingId, null, insertIdx);
        if (colChanged && !orderChanged) saveItems();
        if (colChanged && dragSessionColCount > dragInitialColCount) {
          const maxOccupied = items
            .filter((n) => n.type === 'folder')
            .reduce((m, f) => Math.max(m, f.tileCol || 0), 0);
          dragSessionColCount = Math.max(dragInitialColCount, maxOccupied + 1);
        }
        return colChanged || orderChanged;
      });
      if (moved) lastLiveSwapAt = Date.now();
      return;
    }

    const colEl = hit.closest('.tile-column[data-col]');
    if (colEl) {
      const colIdx = Number(colEl.dataset.col);
      const dragged = locate(draggingId);
      if (!dragged || dragged.node.tileCol === colIdx) return;
      const moved = renderWithFlip(() => {
        dragged.node.tileCol = colIdx;
        saveItems();
        if (dragSessionColCount > dragInitialColCount) {
          const maxOccupied = items
            .filter((n) => n.type === 'folder')
            .reduce((m, f) => Math.max(m, f.tileCol || 0), 0);
          dragSessionColCount = Math.max(dragInitialColCount, maxOccupied + 1);
        }
        return true;
      });
      if (moved) lastLiveSwapAt = Date.now();
    }
    return;
  }

  // 拖动普通快捷方式/磁贴/文件夹卡片
  const targetCard = hit.closest('[data-id]:not(.tile-group)');
  if (targetCard && targetCard.dataset.id !== draggingId) {
    const targetId = targetCard.dataset.id;
    const dragged = locate(draggingId);
    const target = locate(targetId);
    if (!dragged || !target) return;
    if (dragged.node.type === 'folder' && locate(targetId, [dragged.node])) return;

    // 经典模式或磁贴子文件夹：悬停在已展开文件夹的空白内容区时，放入该文件夹内部
    if (
      (targetCard.classList.contains('folder-card') && hit.closest('.folder-body')) ||
      (targetCard.classList.contains('tile-folder-wrap') && hit.closest('.tile-subgrid'))
    ) {
      if (dragged.parentId !== targetId && renderWithFlip(() => moveNode(draggingId, targetId))) {
        lastLiveSwapAt = Date.now();
      }
      return;
    }

    let insertIdx;
    if (dragged.parentId === target.parentId) {
      insertIdx = dragged.index < target.index ? target.index + 1 : target.index;
    } else {
      const rect = targetCard.getBoundingClientRect();
      const before = clientX < rect.left + rect.width / 2;
      insertIdx = before ? target.index : target.index + 1;
    }
    if (renderWithFlip(() => moveNode(draggingId, target.parentId, insertIdx))) {
      lastLiveSwapAt = Date.now();
    }
    return;
  }

  // 悬停在空分组或分组空白区域
  const targetGroup = hit.closest('.tile-group');
  if (targetGroup) {
    const rawId = targetGroup.dataset.id;
    const targetId = rawId && rawId !== '__root_group__' ? rawId : null;
    const dragged = locate(draggingId);
    if (!dragged || dragged.parentId === targetId) return;
    if (renderWithFlip(() => moveNode(draggingId, targetId))) {
      lastLiveSwapAt = Date.now();
    }
  }
}

document.addEventListener('pointermove', (e) => {
  if (!draggingId && pendingDrag) {
    if (Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) {
      startPointerDrag(e.clientX, e.clientY);
    }
  }
  if (!draggingId || !floatingEl) return;
  floatingEl.style.transform = `translate3d(${e.clientX - dragStartX}px, ${e.clientY - dragStartY}px, 0)`;
  handleDragHover(e.clientX, e.clientY);
});

function finishPointerDrag() {
  pendingDrag = null;
  if (!draggingId) return;

  const wasGroup = draggingIsGroup;
  draggingId = null;
  draggingIsGroup = false;
  dragInitialColCount = 0;
  dragSessionColCount = 0;

  if (floatingEl) {
    floatingEl.remove();
    floatingEl = null;
  }
  document.body.classList.remove('is-dragging', 'dragging-group');
  document.querySelectorAll('.dragging-placeholder').forEach((n) => n.classList.remove('dragging-placeholder'));

  if (wasGroup) {
    renderWithFlip(() => {
      compactEmptyColumns();
      saveItems();
      return true;
    });
  } else {
    saveItems();
    render();
  }
  setTimeout(() => {
    suppressNextClick = false;
  }, 0);
}

document.addEventListener('pointerup', finishPointerDrag);
document.addEventListener('pointercancel', finishPointerDrag);

// 阻止浏览器对 <a> 链接触发原生拖拽，避免劫持自定义 Pointer 拖拽
rootEl.addEventListener('dragstart', (e) => e.preventDefault());

// 拖动刚结束时阻止 <a> 链接或文件夹触发点击
rootEl.addEventListener(
  'click',
  (e) => {
    if (suppressNextClick) {
      e.preventDefault();
      e.stopPropagation();
    }
  },
  true
);

// ===== 右键菜单 =====

const ctxMenu = document.createElement('div');
ctxMenu.id = 'ctx-menu';
ctxMenu.className = 'hidden';
document.body.appendChild(ctxMenu);

const TILE_SIZES = [
  { id: 'small', label: '小' },
  { id: 'medium', label: '中' },
  { id: 'wide', label: '宽' },
  { id: 'large', label: '大' },
];

function setTileSize(id, size) {
  const found = locate(id);
  if (!found) return;
  found.node.tileSize = size;
  saveItems();
  render();
}

function showCtxMenu(x, y, entries) {
  ctxMenu.replaceChildren();
  entries.forEach((entry) => {
    if (entry.type === 'size-picker') {
      const row = document.createElement('div');
      row.className = 'ctx-size-row';
      const caption = document.createElement('span');
      caption.className = 'ctx-size-label';
      caption.textContent = '磁贴大小';
      const pills = document.createElement('div');
      pills.className = 'ctx-size-pills';
      TILE_SIZES.forEach((s) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `ctx-size-btn${entry.current === s.id ? ' active' : ''}`;
        btn.textContent = s.label;
        btn.addEventListener('click', () => {
          hideCtxMenu();
          entry.onSelect(s.id);
        });
        pills.appendChild(btn);
      });
      row.append(caption, pills);
      ctxMenu.appendChild(row);
      return;
    }

    const item = document.createElement('button');
    item.className = 'ctx-item';
    item.textContent = entry.label;
    item.addEventListener('click', () => {
      hideCtxMenu();
      entry.action();
    });
    ctxMenu.appendChild(item);
  });
  ctxMenu.classList.remove('hidden');
  // 防止菜单超出屏幕
  const rect = ctxMenu.getBoundingClientRect();
  ctxMenu.style.left = `${Math.min(x, window.innerWidth - rect.width - 8)}px`;
  ctxMenu.style.top = `${Math.min(y, window.innerHeight - rect.height - 8)}px`;
}

function hideCtxMenu() {
  ctxMenu.classList.add('hidden');
}

document.addEventListener('click', hideCtxMenu);
document.addEventListener('scroll', hideCtxMenu);
window.addEventListener('resize', hideCtxMenu);

// 新建文件夹对话框
async function createFolder(parentId) {
  const values = await showDialog({
    title: parentId ? '新建子文件夹' : '新建文件夹',
    fields: [{ id: 'name', label: '文件夹名称', placeholder: '例如：工作' }],
    confirmText: '创建',
  });
  if (!values || !values.name) return;
  const folder = { id: uid(), type: 'folder', name: values.name, children: [] };
  if (parentId) {
    const parent = locate(parentId);
    parent.node.children.push(folder);
    expandedFolders.add(parentId);
  } else {
    items.push(folder);
  }
  saveItems();
  render();
}

// 重命名节点
async function renameNode(id) {
  const found = locate(id);
  if (!found) return;
  const values = await showDialog({
    title: '重命名',
    fields: [{ id: 'name', label: '名称', value: found.node.name }],
    confirmText: '保存',
  });
  if (!values || !values.name) return;
  found.node.name = values.name;
  saveItems();
  render();
}

rootEl.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const cardEl = e.target.closest('[data-id]');

  if (!cardEl) {
    // 空白处：预设网站 / 添加快捷方式 / 新建文件夹
    showCtxMenu(e.clientX, e.clientY, [
      { label: '预设网站', action: () => openAddShortcutDialog(null, 'presets') },
      { label: '添加快捷方式', action: () => openAddShortcutDialog(null, 'custom') },
      { label: '新建文件夹', action: () => createFolder(null) },
    ]);
    return;
  }

  const id = cardEl.dataset.id;
  const found = locate(id);
  if (!found) return;

  const isTiles = settings.layoutStyle === 'tiles';
  const isTileElement = cardEl.classList.contains('tile') || cardEl.classList.contains('tile-folder-wrap');

  if (found.node.type === 'folder') {
    const entries = [
      { label: '添加预设网站', action: () => openAddShortcutDialog(id, 'presets') },
      { label: '新建子文件夹', action: () => createFolder(id) },
      { label: '重命名', action: () => renameNode(id) },
      { label: '删除文件夹', action: () => removeNode(id) },
    ];
    if (isTiles && isTileElement) {
      entries.unshift({
        type: 'size-picker',
        current: found.node.tileSize || 'medium',
        onSelect: (size) => setTileSize(id, size),
      });
    }
    showCtxMenu(e.clientX, e.clientY, entries);
  } else {
    const entries = [
      { label: '重命名', action: () => renameNode(id) },
      { label: '删除快捷方式', action: () => removeNode(id) },
    ];
    if (isTiles) {
      entries.unshift({
        type: 'size-picker',
        current: found.node.tileSize || 'medium',
        onSelect: (size) => setTileSize(id, size),
      });
    }
    showCtxMenu(e.clientX, e.clientY, entries);
  }
});

// ===== 通用对话框 =====

// showDialog({ title, fields, confirmText }) => Promise<值对象 | null>
function showDialog({ title, fields, confirmText = '确定' }) {
  return new Promise((resolve) => {
    const overlay = document.createElement('div');
    overlay.className = 'overlay';

    const panel = document.createElement('div');
    panel.className = 'panel';

    const heading = document.createElement('h2');
    heading.textContent = title;
    panel.appendChild(heading);

    const inputs = [];
    fields.forEach((field) => {
      const wrap = document.createElement('div');
      wrap.className = 'setting-item';
      const label = document.createElement('label');
      label.textContent = field.label;
      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = field.placeholder || '';
      input.value = field.value || '';
      input.autocomplete = 'off';
      wrap.append(label, input);
      panel.appendChild(wrap);
      inputs.push(input);
    });

    const actions = document.createElement('div');
    actions.className = 'dialog-actions';
    const cancelBtn = document.createElement('button');
    cancelBtn.className = 'btn';
    cancelBtn.textContent = '取消';
    const saveBtn = document.createElement('button');
    saveBtn.className = 'btn primary';
    saveBtn.textContent = confirmText;
    actions.append(cancelBtn, saveBtn);
    panel.appendChild(actions);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);

    const finish = (result) => {
      overlay.remove();
      document.removeEventListener('keydown', onKeydown);
      resolve(result);
    };
    const submit = () => {
      const values = {};
      fields.forEach((field, i) => {
        values[field.id] = inputs[i].value.trim();
      });
      finish(values);
    };
    const onKeydown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        finish(null);
      } else if (e.key === 'Enter') {
        submit();
      }
    };

    cancelBtn.addEventListener('click', () => finish(null));
    saveBtn.addEventListener('click', submit);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) finish(null);
    });
    document.addEventListener('keydown', onKeydown, true);

    inputs[0].focus();
  });
}

// 添加快捷方式对话框（支持「预设网站」与「自定义」双标签页）
function openAddShortcutDialog(parentId, initialTab = 'presets') {
  const overlay = document.createElement('div');
  overlay.className = 'overlay';

  const panel = document.createElement('div');
  panel.className = 'panel';

  const header = document.createElement('div');
  header.className = 'dialog-header';

  const heading = document.createElement('h2');
  heading.textContent = '添加快捷方式';

  const tabs = document.createElement('div');
  tabs.className = 'dialog-tabs';
  const presetTabBtn = document.createElement('button');
  presetTabBtn.type = 'button';
  presetTabBtn.className = 'dialog-tab';
  presetTabBtn.textContent = '预设网站';
  const customTabBtn = document.createElement('button');
  customTabBtn.type = 'button';
  customTabBtn.className = 'dialog-tab';
  customTabBtn.textContent = '自定义';
  tabs.append(presetTabBtn, customTabBtn);
  header.append(heading, tabs);
  panel.appendChild(header);

  // ===== 预设网站面板 =====
  const presetPane = document.createElement('div');
  presetPane.className = 'preset-pane';

  const searchWrap = document.createElement('div');
  searchWrap.className = 'setting-item preset-search-wrap';
  const filterInput = document.createElement('input');
  filterInput.type = 'text';
  filterInput.placeholder = '搜索预设网站（如 GitHub、Bilibili、恩山...）';
  filterInput.autocomplete = 'off';
  searchWrap.appendChild(filterInput);

  const grid = document.createElement('div');
  grid.className = 'preset-grid';

  presetPane.append(searchWrap, grid);

  // ===== 自定义面板 =====
  const customPane = document.createElement('div');
  customPane.className = 'custom-pane';

  const nameWrap = document.createElement('div');
  nameWrap.className = 'setting-item';
  const nameLabel = document.createElement('label');
  nameLabel.textContent = '名称';
  const nameInput = document.createElement('input');
  nameInput.type = 'text';
  nameInput.placeholder = '例如：GitHub';
  nameInput.autocomplete = 'off';
  nameWrap.append(nameLabel, nameInput);

  const urlWrap = document.createElement('div');
  urlWrap.className = 'setting-item';
  const urlLabel = document.createElement('label');
  urlLabel.textContent = '网址';
  const urlInput = document.createElement('input');
  urlInput.type = 'text';
  urlInput.placeholder = '例如：github.com';
  urlInput.autocomplete = 'off';
  urlWrap.append(urlLabel, urlInput);

  customPane.append(nameWrap, urlWrap);

  // ===== 底部操作栏 =====
  const actions = document.createElement('div');
  actions.className = 'dialog-actions';
  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'btn';
  cancelBtn.textContent = '取消';
  const confirmBtn = document.createElement('button');
  confirmBtn.type = 'button';
  confirmBtn.className = 'btn primary';
  actions.append(cancelBtn, confirmBtn);

  panel.append(presetPane, customPane, actions);
  overlay.appendChild(panel);
  document.body.appendChild(overlay);

  const targetList = parentId ? locate(parentId)?.node.children || [] : items;
  const existingPresetIds = new Set(
    targetList.map((n) => findPresetForNode(n)?.id).filter(Boolean)
  );
  const selectedIds = new Set();
  let activeTab = initialTab;

  const updateConfirmButton = () => {
    if (activeTab === 'presets') {
      const count = selectedIds.size;
      confirmBtn.textContent = count > 0 ? `添加选中 (${count})` : '请选择网站';
      confirmBtn.disabled = count === 0;
    } else {
      confirmBtn.textContent = '添加';
      confirmBtn.disabled = false;
    }
  };

  const renderPresetGrid = () => {
    const query = filterInput.value.trim().toLowerCase();
    const list = query
      ? PRESET_SITES.filter(
          (s) =>
            s.name.toLowerCase().includes(query) ||
            s.desc.toLowerCase().includes(query) ||
            s.url.toLowerCase().includes(query)
        )
      : PRESET_SITES;

    grid.replaceChildren();
    if (!list.length) {
      const empty = document.createElement('div');
      empty.className = 'preset-empty';
      empty.textContent = '没有匹配的预设网站，可切换到「自定义」手动添加';
      grid.appendChild(empty);
      return;
    }

    list.forEach((site) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'preset-card';
      card.title = `${site.name} — ${site.desc}\n${site.url}`;
      if (selectedIds.has(site.id)) card.classList.add('selected');

      const iconBox = document.createElement('div');
      iconBox.className = 'preset-icon';
      const svg = createPresetIcon(site.id, 24);
      if (svg) iconBox.appendChild(svg);

      const title = document.createElement('span');
      title.className = 'preset-name';
      title.textContent = site.name;

      card.append(iconBox, title);

      if (existingPresetIds.has(site.id)) {
        const badge = document.createElement('span');
        badge.className = 'preset-added';
        badge.textContent = '已添加';
        card.appendChild(badge);
      }

      card.addEventListener('click', () => {
        if (selectedIds.has(site.id)) selectedIds.delete(site.id);
        else selectedIds.add(site.id);
        card.classList.toggle('selected', selectedIds.has(site.id));
        updateConfirmButton();
      });

      grid.appendChild(card);
    });
  };

  const switchTab = (tab) => {
    activeTab = tab;
    const isPresets = tab === 'presets';
    panel.classList.toggle('panel-wide', isPresets);
    presetTabBtn.classList.toggle('active', isPresets);
    customTabBtn.classList.toggle('active', !isPresets);
    presetPane.classList.toggle('hidden', !isPresets);
    customPane.classList.toggle('hidden', isPresets);
    updateConfirmButton();
    if (isPresets) filterInput.focus();
    else nameInput.focus();
  };

  const close = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKeydown, true);
  };

  const submit = () => {
    if (activeTab === 'presets') {
      if (!selectedIds.size) return;
      const newNodes = PRESET_SITES.filter((s) => selectedIds.has(s.id)).map((s) => ({
        id: uid(),
        type: 'link',
        name: s.name,
        url: s.url,
        presetId: s.id,
      }));
      addNodesToParent(parentId, newNodes);
      close();
    } else {
      const name = nameInput.value.trim();
      const url = urlInput.value.trim();
      if (!name || !url) return;
      const normalized = normalizeUrl(url);
      const matched = findPresetForNode({ url: normalized });
      addNodesToParent(parentId, [
        {
          id: uid(),
          type: 'link',
          name,
          url: normalized,
          ...(matched ? { presetId: matched.id } : {}),
        },
      ]);
      close();
    }
  };

  const onKeydown = (e) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    } else if (e.key === 'Enter') {
      if (activeTab === 'custom' || selectedIds.size > 0) {
        submit();
      }
    }
  };

  presetTabBtn.addEventListener('click', () => switchTab('presets'));
  customTabBtn.addEventListener('click', () => switchTab('custom'));
  filterInput.addEventListener('input', renderPresetGrid);
  cancelBtn.addEventListener('click', close);
  confirmBtn.addEventListener('click', submit);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  document.addEventListener('keydown', onKeydown, true);

  renderPresetGrid();
  switchTab(initialTab);
}

export function initShortcuts() {
  window.addEventListener('qtab:layout-change', render);
  window.addEventListener('resize', () => {
    if (settings.layoutStyle === 'tiles') render();
  });
  render();
}
