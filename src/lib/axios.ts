
import Axios, { AxiosError, AxiosRequestConfig } from 'axios'

export const AXIOS_INSTANCE = Axios.create({ baseURL: 'http://localhost:3333' })



export const customInstance = <T>(
    config: AxiosRequestConfig,
    options?: AxiosRequestConfig,
): Promise<T> => {
    const promise = AXIOS_INSTANCE({ ...config, ...options, }).then(({ data }) => data)
    return promise
}

export const api = AXIOS_INSTANCE

export type ErrorType<Error> = AxiosError<Error>;

export type BodyType<BodyData> = BodyData;


// Or, in case you want to wrap the body type (optional)

// (if the custom instance is processing data before sending it, like changing the case for example)

// export type BodyType<BodyData> = CamelCase<BodyData>;