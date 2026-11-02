import { readPages, validateContent } from './content.mjs';
import { navigation } from '../src/config/site.mjs';

try {
  const pages = validateContent(await readPages(), navigation);
  console.log(
    `Content valid: ${pages.length} pages, ${pages.filter((page) => page.data.status === 'draft').length} drafts.`,
  );
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
