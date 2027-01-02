// Keep the synced launcher source untouched. The showcase retains navigation
// and controls backed by sample data. Other desktop actions acknowledge a click.
const controls = 'button, a[href], [role="button"], .pixel-select-option';
// The two editions share a drawer. Only the Bedrock drawer has an icon file input.
const bedrockDrawer = '.version-inspector-drawer:has(input[type="file"])';
const interactiveForms = [
  '.catalog-search', '.catalog-filter-fields', '.multiplayer-page form',
  '.home-custom-form', '.loader-modify-page form', `${bedrockDrawer} .inspector-rename-form`,
  '.direct-download-dialog form',
].join(', ');
const bedrockControls = [
  '.bedrock-catalog button', '.bedrock-local button', '.bedrock-install-actions button',
  '.bedrock-gdk-banner button', `${bedrockDrawer} button`,
].join(', ');
const visualControls = [
  '#sidebar-navigation button',
  '.sidebar-collapse',
  '.sidebar-task',
  '.profile-button',
  '.topbar button',
  '[role="tab"]',
  '[role="combobox"]',
  '[role="switch"]',
  '.pixel-select-option',
  '.pixel-option-remove',
  '.pixel-search-clear',
  '.pixel-number-step',
  '.theme-option',
  '.custom-palette-toggle',
  '.palette-reset',
  '.players-skin-change',
  '.players-skin-reset',
  '.player-skin-dialog button',
  '[data-player-login-trigger]',
  '.players-view-switch',
  '.catalog-view',
  '.catalog-search-submit',
  '.catalog-filter-toggle',
  '.job-toggle',
  '.downloads-page button',
  '.direct-download-dialog button',
  '.launch-switch',
  '.launch-primary',
  '.launch-process-stop',
  '.launch-version-option',
  '.launch-process-toggle',
  '.launch-process-restore',
  '.multiplayer-offline-lan button[aria-haspopup="dialog"]',
  '.sidebar-favorite',
  '.home-summary-action',
  '.home-content-action',
  '.home-widget-hide',
  '.notice-refresh',
  '.home-component-library button',
  '.collapsible-panel-toggle',
  '.home-announcement-toggle',
  '.notice-toggle',
  '.notification-deck button',
  '.onboarding-layer button',
  '.background-settings-actions button:last-child',
  '.settings-advanced-toggle',
  '.world-datapack-row button',
  '.world-backups button',
  '.local-resources-controls button[aria-label="刷新"]',
  '.screenshot-card-open',
  '.local-screenshot-row button[data-tooltip="删除截图"]',
  '.screenshot-viewer button',
  '.loader-modify-page button',
  '.java-downloads button',
  '.multiplayer-members-refresh',
].join(', ');
const visualLabels = /^(?:选择角色 |选择 |切换模型|切换预览朝向|游戏设置 |查看 .+ 本地资源|显示 |仅显示收藏版本$|移除.+筛选$|移除分类筛选$|清空|上一页$|下一页$|返回|关闭$|编辑布局$|完成编辑$|重置筛选$|清除筛选$|筛选$|收起筛选$)/;
const deepLabels = /^(?:查看 .+ 详情$|查看 Minecraft .+ 安装配置$|查看日志$|更多$|前往模组页面$|管理 )/;

type Interaction = 'visual' | 'success' | 'deep';
function labelOf(control: Element) {
  return (control.getAttribute('aria-label') || control.textContent || '')
    .replace(/\s+/g, ' ').trim();
}
function interactionOf(control: Element): Interaction {
  const label = labelOf(control);
  if (control.matches(bedrockControls) || label === '确认卸载' || /^查看 .+ 日志$/.test(label))
    return 'visual';
  if (/^(清理|重试|取消) /.test(label) && control.closest('.job-card, .download-card'))
    return 'visual';
  if (['重新查看引导', '查看文件', '关闭对话框', '关闭错误提示', '下载 Java', '扫描', '手动添加',
    '修改加载器', '截图管理', '查看资源', '版本设置', '更新整合包'].includes(label))
    return 'visual';
  if (
    /^(存档备份|数据包) /.test(label) ||
    control.matches('.versions-local button[aria-label^="管理 "], .local-resource-title') ||
    control.closest('[aria-label="整合包操作"], [aria-label="模组批量操作"]') ||
    /^(?:制作整合包|更新|浏览数据包|确认|取消|自动填写|检查端口|查看 .+ 崩溃分析)$/.test(label) ||
    control.matches('.local-mod-install-button') ||
    control.matches('.multiplayer-page button[type="submit"]') ||
    control.closest('.multiplayer-page') && /^(?:查看房间|加入房间|离开房间|关闭房间|启动并连接)$/.test(label) ||
    control.closest('.modpack-export-page, .modpack-update-page') &&
      !/^(?:选择位置并导出|开始更新|恢复|打开|选择本地|选择旧包)/.test(label)
  ) return 'visual';
  if (deepLabels.test(label) || control.matches('.catalog-project-info'))
    return 'deep';
  if (control.matches(visualControls) || visualLabels.test(label))
    return 'visual';
  return 'success';
}

export function initializePreviewInteractions(notify: (message: string) => void) {
  const acknowledge = (control: Element) => {
    const label = labelOf(control);
    if (control.closest('.onboarding-login-menu, .local-screenshot-row, .bedrock-testing-banner'))
      notify('请在桌面启动器中完成此操作');
    else notify(label ? `${label}成功` : '操作成功');
    // Action menus close normally, even though their desktop handlers are skipped.
    if (control.closest('.pixel-context-menu, .pixel-select-popup'))
      control.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Escape', bubbles: true,
      }));
  };
  const click = (event: MouseEvent) => {
    const control = event.target instanceof Element
      ? event.target.closest(controls) : null;
    if (!control) return;
    const interaction = interactionOf(control);
    if (interaction === 'visual') return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (interaction === 'success') acknowledge(control);
  };
  const submit = (event: SubmitEvent) => {
    if (event.target instanceof HTMLFormElement && event.target.matches(interactiveForms)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    notify('操作成功');
  };
  const keydown = (event: KeyboardEvent) => {
    if (event.altKey && /^Arrow/.test(event.key) && event.target instanceof Element &&
      event.target.closest('.players-select')) {
      event.preventDefault();
      event.stopImmediatePropagation();
      notify('调整顺序成功');
      return;
    }
    if (event.key !== 'Enter' || !(event.target instanceof HTMLInputElement))
      return;
    const form = event.target.closest('form');
    if (!form || form.matches(interactiveForms)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    const button = form.querySelector('button[type="submit"]');
    if (button) acknowledge(button);
    else notify('操作成功');
  };
  const pointerdown = (event: PointerEvent) => {
    if (event.target instanceof Element &&
      event.target.closest('.players-select'))
      event.stopImmediatePropagation();
  };
  const adapt = (root: ParentNode) => {
    root.querySelectorAll<HTMLElement>(controls).forEach((control) => {
      const interaction = interactionOf(control);
      if (interaction === 'deep') {
        if (control.getAttribute('aria-disabled') !== 'true')
          control.setAttribute('aria-disabled', 'true');
        if (control.tabIndex !== -1) control.tabIndex = -1;
        control.dataset.previewInert = 'true';
      } else if (interaction === 'success') {
        // Empty forms and missing desktop prerequisites must still succeed.
        if (control instanceof HTMLButtonElement && control.disabled &&
          !control.closest('.background-settings'))
          control.disabled = false;
        if (control.getAttribute('aria-disabled') === 'true')
          control.removeAttribute('aria-disabled');
      }
    });
  };
  // Include React portals for dropdowns and menus, as well as the app surface.
  const observer = new MutationObserver(() => adapt(document));
  observer.observe(document.body, {
    childList: true, subtree: true, attributes: true,
    attributeFilter: ['disabled', 'aria-label', 'aria-disabled'],
  });
  adapt(document);
  document.addEventListener('click', click, true);
  document.addEventListener('submit', submit, true);
  document.addEventListener('keydown', keydown, true);
  document.addEventListener('pointerdown', pointerdown, true);
  return () => {
    observer.disconnect();
    document.removeEventListener('click', click, true);
    document.removeEventListener('submit', submit, true);
    document.removeEventListener('keydown', keydown, true);
    document.removeEventListener('pointerdown', pointerdown, true);
  };
}
