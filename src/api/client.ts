import axios from "axios"

const client = axios.create({
    baseURL: "https://data.egov.uz/apiClient",
    timeout: 5000
})

export default client