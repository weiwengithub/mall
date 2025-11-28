
// let env_url = 'thsjbvh.site'
let env_url = 'localhost:8089/api_war_exploded/'
const pro_url = window.location.hostname
//const pro_url = 'api.royalgoldclub.cc'
//let ENV_DEV = 'http://' + env_url+'/wap/' // dev
let ENV_DEV = 'http://' + env_url
let ENV_PRO = 'https://' + pro_url + '/' 
let HOST_URL =''
let BASE_URL = ''
let WS_URL = ''

if (process.env.NODE_ENV === "development"){
    HOST_URL = '/'
    BASE_URL = '/'
    WS_URL = `wss://localhost:8082/data_war_exploded/data/websocket`
}else{
    HOST_URL = 'https://' + pro_url
    BASE_URL =  ENV_PRO
    // WS_URL = `ws://localhost/data/websocket` // 演示环境
    WS_URL = `wss://${pro_url}/data/websocket`
}


export default {
    HOST_URL,
    BASE_URL,
    WS_URL,
}
