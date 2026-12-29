// Loader for the Send buttons: a spinner on the button and a message in the output until the reply arrives.
export async function withLoader(button, out, task) {
  if (button.disabled) return;
  button.disabled = true;
  button.classList.add('is-sending');
  button.setAttribute('aria-busy', 'true');
  out.textContent = 'Sending request…';
  // A very fast reply would only flash the spinner, so keep it visible briefly
  const shown = new Promise((resolve) => setTimeout(resolve, 400));
  try { await shown; await task(); } finally {
    button.disabled = false;
    button.classList.remove('is-sending');
    button.removeAttribute('aria-busy');
  }
}
