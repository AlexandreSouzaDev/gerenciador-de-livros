import type { CategoryColor } from '@/types';

/** Blocos sólidos por cor de categoria: texto sempre com contraste AA. */
export const categoryBlock: Record<CategoryColor, string> = {
    grape: 'bg-grape text-white hover:bg-grape/90',
    sun: 'bg-sun text-ink hover:bg-sun/85',
    coral: 'bg-coral text-ink hover:bg-coral/85',
    mint: 'bg-mint text-ink hover:bg-mint/85',
};

/** Ponto colorido usado em listas e chips. */
export const categoryDot: Record<CategoryColor, string> = {
    grape: 'bg-grape',
    sun: 'bg-sun',
    coral: 'bg-coral',
    mint: 'bg-mint',
};
