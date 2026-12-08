import messages from '../../messages/vi.json';

// shortcut: button labels are Vietnamese because the admin UI is; take a locale if the admin gets translated.
export function confirmDialog(message: string): Promise<boolean> {
  const dialog = document.createElement('dialog');
  dialog.className = 'confirm';
  const text = document.createElement('p');
  text.textContent = message;
  const form = document.createElement('form');
  form.method = 'dialog';
  const button = (label: string, value: string, className: string) => {
    const element = document.createElement('button');
    element.value = value;
    element.className = className;
    element.textContent = label;
    form.append(element);
  };
  button(messages.admin.dialog.cancel, '', 'btn sm');
  button(messages.admin.dialog.confirm, 'yes', 'btn sm danger');
  dialog.append(text, form);
  document.body.append(dialog);
  dialog.showModal();
  return new Promise((resolve) => {
    dialog.addEventListener('close', () => {
      resolve(dialog.returnValue === 'yes');
      dialog.remove();
    }, { once: true });
  });
}
