import { Modal } from '@mantine/core';
import PostShare from "../PostShare/PostShare.jsx";

function ShareModal({ modalOpened, setModalOpened }) {
    return (
        <Modal
            overlayProps={{ opacity: 0.55, blur: 3 }}
            size="55%"
            opened={modalOpened}
            onClose={() => setModalOpened(false)}
        >
            <PostShare />
        </Modal>
    );
}

export default ShareModal;
