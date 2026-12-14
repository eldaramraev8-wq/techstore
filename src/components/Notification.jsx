import { useStore } from '../context/StoreContext';
export default function Notification() {
    const { notice } = useStore();
    return notice ? <div className="toast" role="status">{notice}</div> : null;
}
