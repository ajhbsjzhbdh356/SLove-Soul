import React from 'react';

// New "Modern & Fantastic" Icon Set

export const BoltIcon: React.FC<{ className?: string; title?: string; }> = ({ className = "w-6 h-6", title }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      {title && <title>{title}</title>}
      <path fillRule="evenodd" d="M14.615 1.595a.75.75 0 01.359.852L12.982 9.75h7.268a.75.75 0 01.548 1.262l-10.5 11.25a.75.75 0 01-1.272-.71l2.982-8.25H3.75a.75.75 0 01-.548-1.262l10.5-11.25a.75.75 0 01.913-.143z" clipRule="evenodd" />
    </svg>
);

export const ClockIcon: React.FC<{ className?: string; title?: string; }> = ({ className = "w-6 h-6", title }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        {title && <title>{title}</title>}
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);

export const SparklesIcon: React.FC<{ className?: string; title?: string; }> = ({ className = "w-6 h-6", title }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    {title && <title>{title}</title>}
    <path d="M12 2.25a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM6.166 6.166a.75.75 0 011.06 0l2.122 2.122a.75.75 0 11-1.061 1.06L6.166 7.227a.75.75 0 010-1.06zM3 12a.75.75 0 01.75-.75h3a.75.75 0 010 1.5h-3A.75.75 0 013 12zm3.166 5.834a.75.75 0 010 1.06l-2.122 2.122a.75.75 0 11-1.06-1.061l2.121-2.121a.75.75 0 011.061 0zM12 18a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zm4.773-11.834a.75.75 0 011.06 0l2.122 2.121a.75.75 0 11-1.061 1.06l-2.121-2.122a.75.75 0 010-1.06zM21 12a.75.75 0 01-.75.75h-3a.75.75 0 010 1.5h3a.75.75 0 01.75.75zm-3.166 5.834a.75.75 0 010 1.06l2.122 2.122a.75.75 0 111.06-1.06l-2.121-2.121a.75.75 0 01-1.061 0z" />
  </svg>
);

export const HeartIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-1.344-.688 15.182 15.182 0 01-1.923-1.283c-.696-.65-1.3-1.32-1.815-2.022a21.737 21.737 0 01-1.631-2.61c-1.01-1.933-1.65-4.22-1.65-6.663C3.602 4.024 6.308 1.5 9.75 1.5c1.614 0 3.094.632 4.222 1.76l.128.121.128-.121C15.156 2.132 16.636 1.5 18.25 1.5c3.442 0 6.148 2.524 6.148 6.023 0 2.443-.64 4.73-1.65 6.663a21.737 21.737 0 01-1.631 2.61c-.516.702-1.12 1.372-1.815 2.022a15.182 15.182 0 01-1.923 1.283 15.247 15.247 0 01-1.344.688l-.022.012-.007.003z" />
  </svg>
);

export const HeartOutlineIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
    </svg>
);

export const EditIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32l8.4-8.4z" />
    <path d="M5.25 5.25a3 3 0 00-3 3v10.5a3 3 0 003 3h10.5a3 3 0 003-3V13.5a.75.75 0 00-1.5 0v5.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5V8.25a1.5 1.5 0 011.5-1.5h5.25a.75.75 0 000-1.5H5.25z" />
  </svg>
);

export const EllipsisVerticalIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M10.5 6a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zm0 6a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0zm0 6a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" />
    </svg>
);

export const CloseIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);

export const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
    </svg>
);

export const ArrowRightIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12l-7.5-7.5M3 12h18" />
    </svg>
);

export const ArrowPathIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.664 0l3.181-3.183m-11.664 0l3.181-3.183a8.25 8.25 0 00-11.664 0l3.181 3.183z" />
    </svg>
);

export const BookOpenIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M11.25 4.533A9.707 9.707 0 006 3a9.735 9.735 0 00-3.25.555.75.75 0 00-.5.707v14.25a.75.75 0 001 .707A9.735 9.735 0 006 21a9.707 9.707 0 005.25-1.533.75.75 0 000-1.32v-3.342a.75.75 0 00-.75-.75h-1.5a.75.75 0 00-.75.75v3.342a.75.75 0 000 1.32A8.231 8.231 0 016 19.5a8.231 8.231 0 01-2.25-.33v-11.34A8.231 8.231 0 016 4.5a8.231 8.231 0 013.75 1.033v3.342a.75.75 0 00.75.75h1.5a.75.75 0 00.75-.75V5.533a.75.75 0 00-1-1.000z" />
        <path d="M12.75 4.533A9.707 9.707 0 0118 3a9.735 9.735 0 013.25.555.75.75 0 01.5.707v14.25a.75.75 0 01-1 .707A9.735 9.735 0 0118 21a9.707 9.707 0 01-5.25-1.533.75.75 0 010-1.32v-3.342a.75.75 0 01.75-.75h1.5a.75.75 0 01.75.75v3.342a.75.75 0 010 1.32A8.231 8.231 0 0018 19.5a8.231 8.231 0 002.25-.33v-11.34A8.231 8.231 0 0018 4.5a8.231 8.231 0 00-3.75 1.033v3.342a.75.75 0 01-.75.75h-1.5a.75.75 0 01-.75-.75V5.533a.75.75 0 011-1.000z" />
    </svg>
);

export const BookHeartIcon: React.FC<{ className?: string }> = ({ className = "w-7 h-7" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-1.344-.688 15.182 15.182 0 01-1.923-1.283c-.696-.65-1.3-1.32-1.815-2.022a21.737 21.737 0 01-1.631-2.61c-1.01-1.933-1.65-4.22-1.65-6.663C3.602 4.024 6.308 1.5 9.75 1.5c1.614 0 3.094.632 4.222 1.76l.128.121.128-.121C15.156 2.132 16.636 1.5 18.25 1.5c3.442 0 6.148 2.524 6.148 6.023 0 2.443-.64 4.73-1.65 6.663a21.737 21.737 0 01-1.631 2.61c-.516.702-1.12 1.372-1.815 2.022a15.182 15.182 0 01-1.923 1.283 15.247 15.247 0 01-1.344.688l-.022.012-.007.003z" />
    </svg>
);


export const BrainCircuitIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M17.25 8.5a.75.75 0 000-1.5h-4.5a.75.75 0 000 1.5h4.5zM17.25 11.5a.75.75 0 000-1.5h-4.5a.75.75 0 000 1.5h4.5zM17.25 14.5a.75.75 0 000-1.5h-4.5a.75.75 0 000 1.5h4.5z" />
      <path fillRule="evenodd" d="M9.5 5.5A2.5 2.5 0 0112 3a2.5 2.5 0 012.5 2.5v.19l.78-.78a.75.75 0 111.06 1.06l-.779.78.19.055a2.5 2.5 0 011.838 3.52l-.055.19.78.78a.75.75 0 11-1.06 1.06l-.78-.779-.19.055a2.5 2.5 0 01-3.52-1.838l-.055-.19-.78-.78a.75.75 0 111.06-1.06l.78.779.19-.055a2.5 2.5 0 011.838-1.682v-1.191A1 1 0 0012 4.5a1 1 0 00-1 1v1.19a.75.75 0 010 1.5v1.61a.75.75 0 01-1.5 0v-1.61a.75.75 0 010-1.5V5.5zM12 15a4 4 0 110-8 4 4 0 010 8zm0-1.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" clipRule="evenodd" />
    </svg>
);

export const BuildingStorefrontIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 1.5a.75.75 0 01.75.75v1.5a.75.75 0 01-1.5 0V2.25A.75.75 0 0112 1.5zM18.75 6a.75.75 0 000-1.5h-1.5a.75.75 0 000 1.5h1.5zM5.25 6a.75.75 0 010-1.5h1.5a.75.75 0 010 1.5H5.25z" />
      <path fillRule="evenodd" d="M12 6.75A5.25 5.25 0 0117.25 12v.25a.75.75 0 01-1.5 0V12a3.75 3.75 0 00-3.75-3.75A3.75 3.75 0 008.25 12v.25a.75.75 0 01-1.5 0V12A5.25 5.25 0 0112 6.75zM4.5 14.25a.75.75 0 01.75.75v3a.75.75 0 01-1.5 0v-3a.75.75 0 01.75-.75zM18.75 15v3a.75.75 0 01-1.5 0v-3a.75.75 0 011.5 0z" clipRule="evenodd" />
      <path d="M7.875 15a.75.75 0 00-1.5 0v5.25a.75.75 0 001.5 0V15zm8.25 0a.75.75 0 00-1.5 0v5.25a.75.75 0 001.5 0V15z" />
    </svg>
);

export const CalendarDaysIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M6.75 2.25A.75.75 0 017.5 3v1.5h9V3A.75.75 0 0118 3v1.5h.75a3 3 0 013 3v11.25a3 3 0 01-3 3H5.25a3 3 0 01-3-3V7.5a3 3 0 013-3H6V3a.75.75 0 01.75-.75zM5.25 6.75c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h13.5c.621 0 1.125-.504 1.125-1.125V7.875c0-.621-.504-1.125-1.125-1.125H5.25z" clipRule="evenodd" />
      <path d="M10.09 11.625a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM13.91 11.625a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM10.09 15.375a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25zM13.91 15.375a1.125 1.125 0 100 2.25 1.125 1.125 0 000-2.25z" />
    </svg>
);

export const CameraIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9z" />
        <path fillRule="evenodd" d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.342 1.372l.828 1.328A4.201 4.201 0 0019.5 7.5h.75c1.657 0 3 1.343 3 3v6c0 1.657-1.343 3-3 3h-15a3 3 0 01-3-3v-6c0-1.657 1.343-3 3-3h.75c.701 0 1.363-.306 1.813-.82l.828-1.328A4.201 4.201 0 019.344 3.07zM12 18a6 6 0 100-12 6 6 0 000 12z" clipRule="evenodd" />
    </svg>
);

export const ChartBarIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
    </svg>
);

export const ChatBubbleBottomCenterTextIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M4.804 21.644A6.707 6.707 0 006 21.75a6.721 6.721 0 003.583-1.029c.774.182 1.584.279 2.417.279 5.352 0 9.75-3.67 9.75-8.25s-4.398-8.25-9.75-8.25-9.75 3.67-9.75 8.25c0 1.421.39 2.752 1.07 3.906-2.886 1.478-4.935 2.513-4.935 2.513.047.11.102.218.163.324.304.524.724.932 1.196 1.256a.75.75 0 00.972-.464l1.96-4.832zM15 9.75a.75.75 0 000-1.5H9a.75.75 0 000 1.5h6zm0 2.25a.75.75 0 000-1.5H9a.75.75 0 000 1.5h6z" clipRule="evenodd" />
    </svg>
);

export const ChatBubbleLeftRightIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M1.5 6.375c0-1.036.84-1.875 1.875-1.875h17.25c1.035 0 1.875.84 1.875 1.875v3.026a.75.75 0 01-1.5 0V6.375a.375.375 0 00-.375-.375H3.375a.375.375 0 00-.375.375v9.75c0 .207.168.375.375.375h13.473a.75.75 0 010 1.5H3.375A1.875 1.875 0 011.5 16.125v-9.75z" clipRule="evenodd" />
      <path fillRule="evenodd" d="M8.25 11.625c0-1.036.84-1.875 1.875-1.875h10.5c1.036 0 1.875.84 1.875 1.875v8.25A1.875 1.875 0 0120.625 21.75H13.5l-2.625 2.625a.75.75 0 01-1.06 0L7.125 21.75H5.25A1.875 1.875 0 013.375 19.875v-2.25a.75.75 0 011.5 0v2.25c0 .207.168.375.375.375h2.25a.75.75 0 01.53.22l1.625 1.625 1.625-1.625a.75.75 0 01.53-.22H19.5a.75.75 0 00.75-.75V11.625a.375.375 0 00-.375-.375H10.125a.375.375 0 00-.375.375v.026a.75.75 0 01-1.5 0v-.026z" clipRule="evenodd" />
    </svg>
);

export const CheckIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
);

export const CheckDoubleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75L6.75 15 10.5 9.75" />
    </svg>
);

export const CheckCircleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
  </svg>
);

export const ClipboardCheckIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M11.25 2.25a.75.75 0 01.75.75V4.5h.75a2.25 2.25 0 012.25 2.25v.75h1.5v-1.5a.75.75 0 010-1.5h-1.5A3.75 3.75 0 0012.75 3V2.25a.75.75 0 01-.75-.75h-.75z" />
      <path fillRule="evenodd" d="M8.25 3A3.75 3.75 0 004.5 6.75v10.5A3.75 3.75 0 008.25 21h7.5A3.75 3.75 0 0019.5 17.25V8.25A3.75 3.75 0 0015.75 4.5h-3V3H8.25zM6 6.75A2.25 2.25 0 018.25 4.5h2.25V6h-.75a.75.75 0 01-.75-.75V4.5H8.25A2.25 2.25 0 006 6.75v10.5A2.25 2.25 0 008.25 19.5h7.5A2.25 2.25 0 0018 17.25V8.25A2.25 2.25 0 0015.75 6h-3v3.375c0 .414.336.75.75.75h1.5a.75.75 0 000-1.5h-.75V6H12a.75.75 0 01-.75-.75V4.5h-1.5A2.25 2.25 0 018.25 6H6v.75zM12 15a.75.75 0 00-1.06-1.06l-1.72 1.72-1.125-1.125a.75.75 0 00-1.06 1.06l1.625 1.625a.75.75 0 001.06 0l2.25-2.25a.75.75 0 00-.75-.75z" clipRule="evenodd" />
    </svg>
);

export const CompassIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6a.75.75 0 001.5 0V6zM13.5 13.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0z" clipRule="evenodd" />
    </svg>
);

export const CpuChipIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M14.25 2.25a.75.75 0 00-1.5 0V3h-1.5V2.25a.75.75 0 00-1.5 0V3h-1.5V2.25a.75.75 0 00-1.5 0V3A2.25 2.25 0 006 5.25v1.5a.75.75 0 001.5 0V5.25h1.5v1.5a.75.75 0 001.5 0V5.25h1.5v1.5a.75.75 0 001.5 0V5.25h1.5v1.5a.75.75 0 001.5 0V5.25A2.25 2.25 0 0018 3v-.75a.75.75 0 00-1.5 0V3h-1.5V2.25zM6 9.75A.75.75 0 016.75 9h1.5a.75.75 0 010 1.5h-1.5A.75.75 0 016 9.75zm.75 3a.75.75 0 000 1.5h1.5a.75.75 0 000-1.5h-1.5zm0 3.75a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zM15 9.75a.75.75 0 000-1.5h-1.5a.75.75 0 000 1.5h1.5zm.75 2.25a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zm.75 3.75a.75.75 0 000-1.5h-1.5a.75.75 0 000 1.5h1.5zM9 18.75a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75zm1.5-1.5a.75.75 0 000-1.5h-1.5a.75.75 0 000 1.5h1.5zm0-3.75a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75z" />
      <path fillRule="evenodd" d="M3 1.5A1.5 1.5 0 001.5 3v18A1.5 1.5 0 003 22.5h18a1.5 1.5 0 001.5-1.5V3A1.5 1.5 0 0021 1.5H3zM21 21H3V3h18v18z" clipRule="evenodd" />
    </svg>
);

export const DocumentTextIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0016.5 9h-1.875a1.875 1.875 0 01-1.875-1.875V5.25A3.75 3.75 0 009 1.5H5.625zM12.75 3.75V5.25c0 .414.336.75.75.75h1.5a.75.75 0 00.75-.75V3.962c.328.083.65.204.948.368l.002.001.002.001.001.001a.75.75 0 01.27.27l.001.002.001.001.001.002c.164.298.285.62.368.948V9h-3.375A3.75 3.75 0 009 12.75v6.75H5.625c-.207 0-.375-.168-.375-.375V3.375c0-.207.168-.375.375-.375H9c.148 0 .292.03.428.086a.75.75 0 01.12.068.75.75 0 01.068.12A2.25 2.25 0 0112 5.25v-1.5c.298.164.62.285.948.368z" clipRule="evenodd" />
      <path d="M14.25 10.5a.75.75 0 01-.75.75V18a.75.75 0 001.5 0v-6.75a.75.75 0 01-.75-.75z" />
    </svg>
);

export const ExclamationTriangleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M9.401 3.003c1.155-2 4.043-2 5.197 0l7.355 12.748c1.154 2-.29 4.5-2.599 4.5H4.645c-2.309 0-3.752-2.5-2.598-4.5L9.4 3.003zM12 8.25a.75.75 0 01.75.75v3.75a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75zm0 8.25a.75.75 0 100-1.5.75.75 0 000 1.5z" clipRule="evenodd" />
    </svg>
);

export const EyeIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
      <path fillRule="evenodd" d="M1.323 11.447C2.811 6.976 7.028 3.75 12.001 3.75c4.97 0 9.185 3.223 10.675 7.69.12.362.12.752 0 1.113-1.487 4.471-5.705 7.697-10.677 7.697-4.97 0-9.186-3.223-10.675-7.69a1.762 1.762 0 010-1.113zM17.25 12a5.25 5.25 0 11-10.5 0 5.25 5.25 0 0110.5 0z" clipRule="evenodd" />
    </svg>
);

export const FlagIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M4.5 3.75a.75.75 0 00-1.5 0v16.5a.75.75 0 001.5 0V3.75z" />
      <path d="M19.125 4.515a.75.75 0 01-.625 1.254l-5.25.656-1.054 3.687a.75.75 0 001.448.414l.328-.985a.75.75 0 011.448.414l-1.054 3.687-5.25.656a.75.75 0 01-.625-1.254L11.25 6l5.25-.656a.75.75 0 01.75.75v3.687a.75.75 0 001.5 0V5.25a.75.75 0 00-.875-.735z" />
    </svg>
);

export const GemIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.003 3.224a5.25 5.25 0 013.181 1.201l.424.354 4.04-1.213a.75.75 0 01.916.916l-1.213 4.04.353.425a5.25 5.25 0 011.201 3.181v1.789a5.25 5.25 0 01-1.201 3.181l-.353.424 1.213 4.04a.75.75 0 01-.916.916l-4.04-1.213-.424.353a5.25 5.25 0 01-3.181 1.201h-1.789a5.25 5.25 0 01-3.181-1.201l-.424-.353-4.04 1.213a.75.75 0 01-.916-.916l1.213-4.04-.353-.424a5.25 5.25 0 01-1.201-3.181V9.922a5.25 5.25 0 011.201-3.181l.353-.424-1.213-4.04a.75.75 0 01.916-.916l4.04 1.213.424-.353A5.25 5.25 0 0110.214 3.224h1.789z" />
    </svg>
);

export const GiftIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12.75 1.5a.75.75 0 01.75.75v4.5a.75.75 0 01-1.5 0v-4.5a.75.75 0 01.75-.75z" />
      <path fillRule="evenodd" d="M4.5 9.75A.75.75 0 015.25 9h13.5a.75.75 0 010 1.5H5.25a.75.75 0 01-.75-.75z" clipRule="evenodd" />
      <path d="M12 8.25a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM4.125 12.375a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM19.875 12.375a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM4.125 18.375a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM19.875 18.375a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5zM12 21a2.25 2.25 0 100-4.5 2.25 2.25 0 000 4.5z" />
    </svg>
);

export const HeartCircleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v2.25H9a.75.75 0 000 1.5h2.25V12a.75.75 0 001.5 0V9.75H15a.75.75 0 000-1.5h-2.25V6z" clipRule="evenodd" />
    </svg>
);

export const HomeIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M11.47 3.84a.75.75 0 011.06 0l8.69 8.69a.75.75 0 101.06-1.06l-8.689-8.69a2.25 2.25 0 00-3.182 0L2.47 11.47a.75.75 0 101.06 1.06l8.94-8.94z" />
        <path d="M14.25 5.25a.75.75 0 00-1.5 0v2.625l-3.375-3.375a.75.75 0 00-1.06 1.06l3.375 3.375-1.06 1.06a.75.75 0 101.06 1.06l1.06-1.06 3.375 3.375a.75.75 0 001.06-1.06l-3.375-3.375v-2.625z" />
    </svg>
);

export const HamburgerMenuIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
    </svg>
);

export const LaurelWreathIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25c1.248-1.35 3.234-1.35 4.482 0l1.268 1.373c.43.466 1.13.466 1.56 0l1.268-1.373c1.248-1.35 3.234-1.35 4.482 0 M5.25 12.75c1.248-1.35 3.234-1.35 4.482 0l1.268 1.373c.43.466 1.13.466 1.56 0l1.268-1.373c1.248-1.35 3.234-1.35 4.482 0 M5.25 17.25c1.248-1.35 3.234-1.35 4.482 0l1.268 1.373c.43.466 1.13.466 1.56 0l1.268-1.373c1.248-1.35 3.234-1.35 4.482 0" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75C3.75 5.231 4.981 4 6.5 4s2.75 1.231 2.75 2.75S8.019 9.5 6.5 9.5 3.75 8.269 3.75 6.75z m13.5 0c0-1.519 1.231-2.75 2.75-2.75s2.75 1.231 2.75 2.75S19.519 9.5 18 9.5s-2.75-1.231-2.75-2.75z m-6.75 9c0-1.519 1.231-2.75 2.75-2.75s2.75 1.231 2.75 2.75-1.231 2.75-2.75 2.75-2.75-1.231-2.75-2.75z" />
    </svg>
);

export const LightBulbIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.106a.75.75 0 10-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5h2.25a.75.75 0 01.75.75zM17.894 17.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.106 17.894a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM3 12a.75.75 0 01-.75.75H.75a.75.75 0 010-1.5h1.5A.75.75 0 013 12zM7.106 6.106a.75.75 0 00-1.06 1.06l1.591 1.591a.75.75 0 101.06-1.061L7.106 6.106z" />
    </svg>
);

export const LinkIcon: React.FC<{ className?: string }> = ({ className = "w-4 h-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" />
    </svg>
);

export const MapPinIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 005.16-4.252C19.942 16.635 21 14.433 21 12c0-4.97-4.03-9-9-9s-9 4.03-9 9c0 2.433 1.058 4.635 2.76 6.348a16.975 16.975 0 005.16 4.252zM12 13.5a1.5 1.5 0 100-3 1.5 1.5 0 000 3z" clipRule="evenodd" />
    </svg>
);

export const MicrophoneIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 18.75a6 6 0 006-6v-1.5a6 6 0 00-12 0v1.5a6 6 0 006 6z" />
      <path d="M12 5.25a.75.75 0 01.75.75v6a.75.75 0 01-1.5 0V6A.75.75 0 0112 5.25z" />
      <path d="M12 15a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V15.75A.75.75 0 0112 15z" />
      <path d="M8.25 12a.75.75 0 01.75-.75h6a.75.75 0 010 1.5H9a.75.75 0 01-.75-.75z" />
    </svg>
);

export const MicrophoneSlashIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5a6 6 0 00-12 0v1.5a6 6 0 006 6z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 12.75V3.75m0 9v6.75m-3.75-9.375h7.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 5.25l17.25 13.5" />
    </svg>
);

export const PaintBrushIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M10.56 11.25a.75.75 0 00-1.06 1.06l4.25 4.25a.75.75 0 001.06-1.06l-4.25-4.25z" />
      <path d="M9.5 12.31l-4.25 4.25a.75.75 0 01-1.06-1.06l4.25-4.25a.75.75 0 011.06 1.06z" />
      <path fillRule="evenodd" d="M12.75 3.006a.75.75 0 01.53.22l2.25 2.25a.75.75 0 01-.53 1.28H14.25v2.25h1.5a.75.75 0 010 1.5h-1.5v2.25H15a.75.75 0 010 1.5h-1.25v.75a.75.75 0 01-1.5 0v-.75H11.25a.75.75 0 010-1.5H12v-2.25H9.75a.75.75 0 010-1.5h2.25V6h-.75a.75.75 0 01-.53-1.28l2.25-2.25a.75.75 0 01.53-.22zM12 4.06v1.94h1.94L12 4.061zM10.06 6l1.94-1.94V6h-1.94z" clipRule="evenodd" />
      <path d="M3 19.5a.75.75 0 01.75-.75h16.5a.75.75 0 010 1.5H3.75a.75.75 0 01-.75-.75z" />
    </svg>
);

export const TrophyIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M16.5 18.75h-9a9.75 9.75 0 001.05-4.275 9.75 9.75 0 00-1.05-4.275h9a9.75 9.75 0 00-1.05 4.275 9.75 9.75 0 001.05 4.275zM19.5 9.75h.008v.008h-.008V9.75zm0 4.5h.008v.008h-.008v-.008zm-15 0h.008v.008H4.5v-.008zm0-4.5h.008v.008H4.5V9.75zM12 21V15m0 0V3.75m0 11.25H7.5m4.5 0h4.5" />
    </svg>
);

export const QuestionMarkCircleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm8.25-1.5a.75.75 0 01.75.75v.75c0 .414.336.75.75.75h.75a.75.75 0 010 1.5h-.75a2.25 2.25 0 00-2.25-2.25v-.75a.75.75 0 01.75-.75zM12 15a.75.75 0 00-.75.75v.008c0 .414.336.75.75.75h.008a.75.75 0 00.75-.75v-.008a.75.75 0 00-.75-.75H12z" clipRule="evenodd" />
    </svg>
);

export const ReplyIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M9.53 2.47a.75.75 0 010 1.06L4.81 8.25H15a6.75 6.75 0 010 13.5h-3a.75.75 0 010-1.5h3a5.25 5.25 0 100-10.5H4.81l4.72 4.72a.75.75 0 11-1.06 1.06l-6-6a.75.75 0 010-1.06l6-6a.75.75 0 011.06 0z" clipRule="evenodd" />
    </svg>
);

export const PencilIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M21.731 2.269a2.625 2.625 0 00-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 000-3.712zM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 00-1.32 2.214l-.8 2.685a.75.75 0 00.933.933l2.685-.8a5.25 5.25 0 002.214-1.32l8.4-8.4z" />
        <path d="M5.25 5.25a3 3 0 00-3 3v10.5a3 3 0 003 3h10.5a3 3 0 003-3V13.5a.75.75 0 00-1.5 0v5.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5V8.25a1.5 1.5 0 011.5-1.5h5.25a.75.75 0 000-1.5H5.25z" />
    </svg>
);

// FIX: Added title prop to ShieldCheckIcon
export const ShieldCheckIcon: React.FC<{ className?: string; title?: string; }> = ({ className = "w-6 h-6", title }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        {title && <title>{title}</title>}
        <path fillRule="evenodd" d="M12.516 2.17a.75.75 0 00-1.032 0 11.209 11.209 0 01-7.877 3.08.75.75 0 00-.722.515A12.74 12.74 0 002.25 9.75c0 5.942 4.064 10.933 9.563 12.348a.749.749 0 00.374 0c5.499-1.415 9.563-6.406 9.563-12.348 0-1.39-.223-2.73-.635-3.985a.75.75 0 00-.722-.516l-.143.001c-2.996 0-5.717-1.17-7.734-3.08zm3.094 8.016a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z" clipRule="evenodd" />
    </svg>
);

export const StopIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M4.5 7.5a3 3 0 013-3h9a3 3 0 013 3v9a3 3 0 01-3 3h-9a3 3 0 01-3-3v-9z" clipRule="evenodd" />
    </svg>
);

export const TrashIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M16.5 4.478v.227a48.816 48.816 0 013.878.512.75.75 0 11-.256 1.478l-.209-.035-1.005 13.07a3 3 0 01-2.991 2.77H8.084a3 3 0 01-2.991-2.77L4.087 6.66l-.209.035a.75.75 0 01-.256-1.478A48.567 48.567 0 017.5 4.705v-.227c0-1.564 1.213-2.9 2.816-2.951a52.662 52.662 0 013.369 0c1.603.051 2.815 1.387 2.815 2.951zm-6.136-1.452a51.196 51.196 0 013.273 0C14.39 3.05 15 3.684 15 4.478v.113a49.488 49.488 0 00-6 0v-.113c0-.794.609-1.428 1.364-1.452z" clipRule="evenodd" />
    </svg>
);

export const PaperAirplaneIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
    </svg>
);

export const PlayCircleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm14.024-.983a1.125 1.125 0 010 1.966l-5.603 3.113A1.125 1.125 0 019 15.113V8.887c0-.857.921-1.4 1.671-.983l5.603 3.113z" clipRule="evenodd" />
    </svg>
);

export const PauseCircleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zM9 8.25a.75.75 0 00-.75.75v6c0 .414.336.75.75.75h.75a.75.75 0 00.75-.75V9a.75.75 0 00-.75-.75H9zm5.25 0a.75.75 0 00-.75.75v6c0 .414.336.75.75.75H15a.75.75 0 00.75-.75V9a.75.75 0 00-.75-.75h-.75z" clipRule="evenodd" />
    </svg>
);

export const CameraSparklesIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M12 9a3.75 3.75 0 100 7.5A3.75 3.75 0 0012 9zm4.321-6.91a.75.75 0 00-1.061 0l-1.01 1.01a.75.75 0 00-1.06 1.06l1.009 1.01a.75.75 0 001.06 0l1.01-1.01a.75.75 0 000-1.06zM20.25 12a.75.75 0 01-.75.75H18a.75.75 0 010-1.5h1.5a.75.75 0 01.75.75zM15.28 15.28a.75.75 0 001.06 1.06l1.01-1.009a.75.75 0 10-1.06-1.06l-1.01 1.01z" clipRule="evenodd" />
        <path d="M9.344 3.071a49.52 49.52 0 015.312 0c.967.052 1.83.585 2.342 1.372l.828 1.328A4.201 4.201 0 0019.5 7.5h.75c1.657 0 3 1.343 3 3v6c0 1.657-1.343 3-3 3h-15a3 3 0 01-3-3v-6c0-1.657 1.343-3 3-3h.75c.701 0 1.363-.306 1.813-.82l.828-1.328A4.201 4.201 0 019.344 3.07zM12 18a6 6 0 100-12 6 6 0 000 12z" />
    </svg>
);

export const CircularProgress: React.FC<{
    className?: string;
    progress: number;
    strokeWidth?: number;
    viewBoxSize?: number;
    children?: React.ReactNode;
}> = ({ className = "w-20 h-20", progress, strokeWidth = 8, viewBoxSize = 100, children }) => {
    const radius = (viewBoxSize / 2) - (strokeWidth * 2);
    const circumference = radius * 2 * Math.PI;
    const offset = circumference - (progress / 100) * circumference;
    const scoreColorClass = progress >= 80 ? "text-green-500" : progress >= 50 ? "text-yellow-500" : "text-red-500";
    return (
        <div className={`relative inline-flex items-center justify-center ${className}`}>
            <svg className="w-full h-full" viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}>
                <circle className="text-slate-200" strokeWidth={strokeWidth} stroke="currentColor" fill="transparent" r={radius} cx={viewBoxSize / 2} cy={viewBoxSize / 2} />
                <circle className={`${scoreColorClass} transition-all duration-500 ease-out`} strokeWidth={strokeWidth} strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" stroke="currentColor" fill="transparent" r={radius} cx={viewBoxSize / 2} cy={viewBoxSize / 2} style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }} />
            </svg>
            <div className="absolute">{children}</div>
        </div>
    );
};

export const VideoCameraIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5z" />
      <path d="M19.5 6.75a.75.75 0 00-1.28-.53l-4.72 4.72v3.53l4.72 4.72a.75.75 0 001.28-.53V6.75z" />
    </svg>
);

export const PuzzlePieceIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M14.625 10.75a.75.75 0 01.75-.75h5.25a.75.75 0 010 1.5h-3.328l1.04 1.04a.75.75 0 01-1.06 1.06l-1.75-1.75a.75.75 0 010-1.06z" />
        <path fillRule="evenodd" d="M1.5 6.75A1.5 1.5 0 013 5.25h12A1.5 1.5 0 0116.5 6v1.405l-2.02 2.02A3 3 0 0012 11.25v2.505a3 3 0 00-2.48 2.02l-2.02 2.02V18A1.5 1.5 0 013 16.5v-9.75zM12 12.75a1.5 1.5 0 00-1.5 1.5v2.505a1.5 1.5 0 00.72 1.283l2.02 2.02h3.29a1.5 1.5 0 001.5-1.5v-9.75a1.5 1.5 0 00-1.5-1.5H3.01a1.5 1.5 0 00-1.464 1.22l8.261 8.261a3 3 0 012.188-.931V12.75z" clipRule="evenodd" />
    </svg>
);

export const SearchIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
    </svg>
);

export const XCircleIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-1.72 6.97a.75.75 0 10-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 101.06 1.06L12 13.06l1.72 1.72a.75.75 0 101.06-1.06L13.06 12l1.72-1.72a.75.75 0 10-1.06-1.06L12 10.94l-1.72-1.72z" clipRule="evenodd" />
    </svg>
);

export const PhotographIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M1.5 6.375c0-1.036.84-1.875 1.875-1.875h17.25c1.035 0 1.875.84 1.875 1.875v11.25c0 1.035-.84 1.875-1.875 1.875H3.375A1.875 1.875 0 011.5 17.625V6.375z" />
        <path d="M16.5 7.5a1.5 1.5 0 11-3 0 1.5 1.5 0 013 0zM5.625 13.125a1.875 1.875 0 100-3.75 1.875 1.875 0 000 3.75zM12.75 15.75a.75.75 0 000-1.5h-3a.75.75 0 000 1.5h3z" />
    </svg>
);

export const UsersIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M10.5 6a2.25 2.25 0 114.5 0 2.25 2.25 0 01-4.5 0zM8.25 8.25a3.75 3.75 0 117.5 0 3.75 3.75 0 01-7.5 0zM14.25 11.25a.75.75 0 01.75.75v5.25a.75.75 0 01-1.5 0v-5.25a.75.75 0 01.75-.75z" />
        <path fillRule="evenodd" d="M12 21a8.25 8.25 0 008.25-8.25c0-4.478-3.5-8.25-8.25-8.25S3.75 8.272 3.75 12.75A8.25 8.25 0 0012 21zM9.75 12.75a2.25 2.25 0 104.5 0v3a.75.75 0 01-1.5 0v-3a.75.75 0 11-1.5 0v3a.75.75 0 01-1.5 0v-3z" clipRule="evenodd" />
    </svg>
);

export const RewindIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 15L3 9m0 0l6-6M3 9h12a6 6 0 010 12h-3" />
    </svg>
);

export const StarIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
    </svg>
);

export const PlusIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
    </svg>
);

export const PhoneXMarkIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M1.5 4.5a3 3 0 013-3h1.372c.86 0 1.61.586 1.819 1.42l1.105 4.423a1.875 1.875 0 01-.694 1.955l-1.293.97c-.135.101-.164.279-.087.431l4.248 7.358a.75.75 0 001.255-.518l1.372-4.802a1.875 1.875 0 011.955-.694l4.423 1.105c.834.209 1.42.959 1.42 1.819V19.5a3 3 0 01-3 3h-1.372c-.86 0-1.61-.586-1.819-1.42l-1.105-4.423a1.875 1.875 0 01.694-1.955l1.293-.97c.135-.101.164-.279.087-.431l-4.248-7.358a.75.75 0 00-1.255.518l-1.372 4.802a1.875 1.875 0 01-1.955.694l-4.423-1.105A1.818 1.818 0 011.5 7.872V4.5z" clipRule="evenodd" />
    </svg>
);

export const VideoCameraSlashIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M4.5 4.5a3 3 0 00-3 3v9a3 3 0 003 3h8.25a3 3 0 003-3v-9a3 3 0 00-3-3H4.5z" />
      <path d="M19.5 6.75a.75.75 0 00-1.28-.53l-4.72 4.72v3.53l4.72 4.72a.75.75 0 001.28-.53V6.75z" />
      <path fillRule="evenodd" d="M2.572 4.464a.75.75 0 011.06 0l17.25 17.25a.75.75 0 11-1.06 1.06L2.572 5.525a.75.75 0 010-1.06z" clipRule="evenodd" />
    </svg>
);

export const ShootingStarIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M6.75 9.25a.75.75 0 010-1.5h2.25a.75.75 0 010 1.5H6.75zm3-3.25a.75.75 0 00-1.5 0v2.25a.75.75 0 001.5 0V6z" />
      <path fillRule="evenodd" d="M4.887 2.147a.75.75 0 011.06 0l15.903 15.903a.75.75 0 11-1.06 1.06L3.826 3.208a.75.75 0 011.06-1.061z" clipRule="evenodd" />
    </svg>
);

export const HandRockIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M15.042 21.672L13.684 16.6m0 0l-2.51 2.225.569-9.47 5.227 7.917-3.286-.672zm-7.518-.267A8.25 8.25 0 1120.25 10.5M8.288 14.212A5.25 5.25 0 1117.25 10.5" />
    </svg>
);

export const HandPaperIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M12.75 15l-3.75 3.75m0 0V11.25m0 7.5h7.5m-7.5 0l3.75-3.75M3 12h18M3 12a9 9 0 1118 0 9 9 0 01-18 0z" />
    </svg>
);

export const HandScissorsIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M5.25 7.5A2.25 2.25 0 017.5 5.25h9a2.25 2.25 0 012.25 2.25v9a2.25 2.25 0 01-2.25 2.25h-9a2.25 2.25 0 01-2.25-2.25v-9z" />
        <path d="M9.75 9.75l4.5 4.5m0-4.5l-4.5 4.5" />
    </svg>
);

export const FaceSmileIcon: React.FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zm-2.625 6a.75.75 0 00-1.5 0v.093c-.554.054-1.07.123-1.546.212a.75.75 0 00-.457 1.455 4.979 4.979 0 014.562 0 .75.75 0 00-.457-1.455c-.476-.089-.992-.158-1.546-.212V8.25zm5.25 0a.75.75 0 00-1.5 0v.093c-.554.054-1.07.123-1.546.212a.75.75 0 00-.457 1.455 4.979 4.979 0 014.562 0 .75.75 0 00-.457-1.455c-.476-.089-.992-.158-1.546-.212V8.25zM12 15a2.25 2.25 0 012.25 2.25h-4.5A2.25 2.25 0 0112 15z" clipRule="evenodd" />
    </svg>
);

export const UserIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M7.5 6a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM3.751 20.105a8.25 8.25 0 0116.498 0 .75.75 0 01-.437.695A18.683 18.683 0 0112 22.5c-2.786 0-5.433-.608-7.812-1.7a.75.75 0 01-.437-.695z" clipRule="evenodd" />
  </svg>
);

export const EnvelopeIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M1.5 8.67v8.58a3 3 0 003 3h15a3 3 0 003-3V8.67l-8.928 5.493a.75.75 0 01-.848 0L1.5 8.67z" />
    <path d="M22.5 6.908V6.75a3 3 0 00-3-3h-15a3 3 0 00-3 3v.158l9.329 5.755a.75.75 0 00.848 0L22.5 6.908z" />
  </svg>
);

export const LockClosedIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
  </svg>
);

export const TwitterIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg fill="currentColor" viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.71v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" />
    </svg>
);

export const InstagramIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg fill="currentColor" viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fillRule="evenodd" d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.024.06 1.378.06 3.808s-.012 2.784-.06 3.808c-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.024.048-1.378.06-3.808.06s-2.784-.012-3.808-.06c-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.048-1.024-.06-1.378-.06-3.808s.012-2.784.06-3.808c.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 016.345 2.525c.636-.247 1.363-.416 2.427-.465C9.793 2.013 10.147 2 12.315 2zm0 1.623c-2.393 0-2.72.01-3.66.058a3.267 3.267 0 00-1.597.43c-.56.246-1.007.56-1.448 1.007-.44.44-.76 1.888-1.007 1.448-.22.69-.38 1.417-.43 2.597C3.633 9.428 3.623 9.757 3.623 12s.01 2.572.058 3.518c.05.88.21 1.623.43 2.298.246.56.56 1.007 1.007 1.448.44.44.888.76 1.448 1.007.69.22 1.417.38 2.597.43C9.428 20.368 9.757 20.378 12 20.378s2.572-.01 3.518-.058c.88-.05 1.623-.21 2.298-.43.56-.246 1.007-.56 1.448-1.007.44-.44.76-.888 1.007-1.448.22-.69.38-1.417-.43-2.597.048-1.06.058-1.37.058-3.518s-.01-2.448-.058-3.518c-.05-.88-.21-1.623-.43-2.298-.246-.56-.56-1.007-1.007-1.448-.44-.44-.888-.76-1.448-1.007-.69-.22-1.417-.38-2.597-.43C14.572 3.633 14.243 3.623 12 3.623zm0 3.387a5.166 5.166 0 100 10.332 5.166 5.166 0 000-10.332zm0 1.623a3.543 3.543 0 110 7.086 3.543 3.543 0 010-7.086zM20.378 6.38a1.21 1.21 0 11-2.42 0 1.21 1.21 0 012.42 0z" clipRule="evenodd" />
    </svg>
);

export const FacebookIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg fill="currentColor" viewBox="0 0 24 24" className={className} aria-hidden="true">
        <path fillRule="evenodd" d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" clipRule="evenodd" />
    </svg>
);