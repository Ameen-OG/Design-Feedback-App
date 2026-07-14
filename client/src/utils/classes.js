export const btnBase =
  'inline-flex items-center gap-2 px-6 py-2.5 border-none rounded-lg font-semibold text-[0.95rem] cursor-pointer transition-all duration-300 no-underline disabled:opacity-60 disabled:cursor-not-allowed';

export const btnPrimary = `${btnBase} bg-gradient-to-br from-primary to-secondary text-white hover:not(:disabled):-translate-y-0.5 hover:not(:disabled):shadow-[0_8px_20px_rgba(102,126,234,0.4)]`;

export const btnSecondary = `${btnBase} bg-gray-200 text-gray-700 hover:not(:disabled):bg-gray-300`;

export const btnSuccess = `${btnBase} bg-emerald-500 text-white hover:not(:disabled):bg-emerald-600`;

export const btnDanger = `${btnBase} bg-red-500 text-white hover:not(:disabled):bg-red-600`;

export const btnOutline = `${btnBase} bg-transparent text-primary border-2 border-primary hover:not(:disabled):bg-primary hover:not(:disabled):text-white`;

export const spinner =
  'inline-block w-5 h-5 border-[3px] border-white/30 rounded-full border-t-white animate-spin mr-2 align-middle';

export const spinnerLg =
  'inline-block w-10 h-10 border-4 border-white/30 rounded-full border-t-white animate-spin';

export const formGroup = 'mb-6';

export const formLabel = 'block mb-2 font-medium text-gray-700';

export const formInput =
  'w-full px-4 py-3 border border-gray-300 rounded-lg text-base transition-colors duration-300 font-inherit focus:outline-none focus:border-primary focus:shadow-[0_0_0_3px_rgba(102,126,234,0.1)] disabled:bg-gray-100 disabled:cursor-not-allowed';
