import { useEffect } from "react"

let lockCount = 0
let originalOverflow = ""

function acquireBodyScrollLock() {
    if (lockCount === 0) {
        originalOverflow = document.body.style.overflow
        document.body.style.overflow = "hidden"
    }

    lockCount += 1
}

function releaseBodyScrollLock() {
    if (lockCount === 0) return

    lockCount -= 1

    if (lockCount === 0) {
        document.body.style.overflow = originalOverflow
        originalOverflow = ""
    }
}

function useBodyScrollLock(isLocked = true) {
    useEffect(() => {
        if (!isLocked) return

        acquireBodyScrollLock()

        return releaseBodyScrollLock
    }, [isLocked])
}

export default useBodyScrollLock
