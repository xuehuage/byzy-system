declare module 'react' {
    interface HTMLAttributes<T> {
        // 允许所有Tailwind工具类作为className的值
        className?: string;
    }
}

declare global {
    namespace JSX {
        interface IntrinsicAttributes {
            className?: string;
        }
    }
}

export { };
