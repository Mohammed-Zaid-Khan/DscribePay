import { useUiStore } from '../store/uiStore';

/** Copies text and confirms with a toast; never throws. */
export const useCopy = () => {
  const notify = useUiStore((state) => state.notify);

  return async (text: string, what = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
      notify(`${what} copied to clipboard`, 'success');
    } catch {
      notify('Could not copy. Select the text and copy it instead.', 'error');
    }
  };
};
