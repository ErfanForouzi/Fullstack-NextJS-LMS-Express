 class ErrorHandler extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);  // ارسال پیام به کلاس والد
        this.statusCode = statusCode;

        // مهم است که این خط را برای گرفتن stack trace دقیق‌تر قرار دهید
        Error.captureStackTrace(this, this.constructor);
    }
}
export default ErrorHandler;